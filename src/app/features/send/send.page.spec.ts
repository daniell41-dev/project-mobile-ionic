import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { ToastController } from '@ionic/angular/standalone';
import { SendPage } from './send.page';
import { QrScannerError, QrScannerService } from '../../core/services/qr-scanner.service';

describe('SendPage', () => {
  let component: SendPage;
  let fixture: ComponentFixture<SendPage>;
  let scanner: jasmine.SpyObj<QrScannerService>;
  let toastCtrl: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    scanner = jasmine.createSpyObj<QrScannerService>('QrScannerService', ['scan']);
    toastCtrl = jasmine.createSpyObj<ToastController>('ToastController', ['create']);
    toastCtrl.create.and.resolveTo({ present: () => Promise.resolve() } as HTMLIonToastElement);
    await TestBed.configureTestingModule({
      imports: [SendPage],
      providers: [
        provideRouter([]),
        { provide: QrScannerService, useValue: scanner },
        { provide: ToastController, useValue: toastCtrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SendPage);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts on step 1 with a zero amount', () => {
    expect(component.step()).toBe(1);
    expect(component.amount()).toBe('0');
    expect(component.amountNumber).toBe(0);
  });

  it('selecting a contact advances to step 2', () => {
    const contact = component.data.contacts()[0];
    component.selectContact(contact);
    expect(component.selectedContact()).toBe(contact);
    expect(component.step()).toBe(2);
  });

  describe('pressKey', () => {
    it('replaces the leading zero with the first digit', () => {
      component.pressKey('5');
      expect(component.amount()).toBe('5');
    });

    it('appends subsequent digits', () => {
      component.pressKey('1');
      component.pressKey('2');
      expect(component.amount()).toBe('12');
    });

    it('allows a single decimal point', () => {
      component.pressKey('5');
      component.pressKey('.');
      component.pressKey('.');
      expect(component.amount()).toBe('5.');
    });

    it('limits to two decimals', () => {
      component.pressKey('5');
      component.pressKey('.');
      component.pressKey('2');
      component.pressKey('5');
      component.pressKey('9');
      expect(component.amount()).toBe('5.25');
    });

    it('deletes the last character and floors at zero', () => {
      component.pressKey('5');
      component.pressKey('del');
      expect(component.amount()).toBe('0');
      component.pressKey('del');
      expect(component.amount()).toBe('0');
    });
  });

  describe('filteredContacts', () => {
    it('returns all contacts with an empty query', () => {
      expect(component.filteredContacts().length).toBe(component.data.contacts().length);
    });

    it('filters by name', () => {
      component.contactQuery.set('María');
      const names = component.filteredContacts().map(c => c.name);
      expect(names).toEqual(['María Torres']);
    });

    it('filters by bank, case-insensitive', () => {
      component.contactQuery.set('bbva');
      expect(component.filteredContacts().every(c => c.bank === 'BBVA')).toBeTrue();
    });

    it('returns an empty list when nothing matches', () => {
      component.contactQuery.set('zzz');
      expect(component.filteredContacts().length).toBe(0);
    });
  });

  describe('scanQr', () => {
    const LUIS_CLABE = '012180012345678901';
    const toastMessage = () => toastCtrl.create.calls.mostRecent().args[0]?.message;

    it('selects the contact and preloads the amount from a payment QR', async () => {
      scanner.scan.and.resolveTo(`nimbo://pagar?clabe=${LUIS_CLABE}&monto=250.50`);
      await component.scanQr();
      expect(component.selectedContact()?.name).toBe('Luis Ramírez');
      expect(component.step()).toBe(2);
      expect(component.amountNumber).toBe(250.5);
    });

    it('selects the contact with a zero amount when the QR has no amount', async () => {
      component.amount.set('99');
      scanner.scan.and.resolveTo(`nimbo://pagar?clabe=${LUIS_CLABE}`);
      await component.scanQr();
      expect(component.step()).toBe(2);
      expect(component.amount()).toBe('0');
    });

    it('does nothing when the user cancels', async () => {
      scanner.scan.and.resolveTo(null);
      await component.scanQr();
      expect(component.step()).toBe(1);
      expect(toastCtrl.create).not.toHaveBeenCalled();
    });

    it('warns when the QR is not a Nimbo payment', async () => {
      scanner.scan.and.resolveTo('https://example.com');
      await component.scanQr();
      expect(component.step()).toBe(1);
      expect(toastMessage()).toBe('Este QR no es un cobro de Nimbo.');
    });

    it('warns when the CLABE is not one of your contacts', async () => {
      scanner.scan.and.resolveTo('nimbo://pagar?clabe=999999999999999999');
      await component.scanQr();
      expect(component.step()).toBe(1);
      expect(toastMessage()).toBe('No encontramos a ese destinatario en tus contactos.');
    });

    it('shows the scanner error message', async () => {
      scanner.scan.and.rejectWith(new QrScannerError('Estamos preparando el lector de QR.'));
      await component.scanQr();
      expect(toastMessage()).toBe('Estamos preparando el lector de QR.');
    });
  });
});

describe('SendPage with a payment link', () => {
  async function createWith(query: Record<string, string>): Promise<SendPage> {
    await TestBed.configureTestingModule({
      imports: [SendPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
        { provide: QrScannerService, useValue: jasmine.createSpyObj('QrScannerService', ['scan']) },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(SendPage);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('preselects the contact and amount from the URL', async () => {
    const page = await createWith({ clabe: '002180012345678902', monto: '75.00' });
    expect(page.selectedContact()?.name).toBe('María Torres');
    expect(page.step()).toBe(2);
    expect(page.amountNumber).toBe(75);
  });

  it('ignores an invalid payment in the URL', async () => {
    const page = await createWith({ clabe: '123', monto: '75' });
    expect(page.step()).toBe(1);
    expect(page.selectedContact()).toBeNull();
  });
});
