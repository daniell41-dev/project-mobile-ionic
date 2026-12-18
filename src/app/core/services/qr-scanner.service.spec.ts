import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { QrScannerService } from './qr-scanner.service';

class TestableQrScannerService extends QrScannerService {
  native = false;
  nativeResult: string | null = 'nimbo://pagar?clabe=012180012345678901';
  protected override isNative() { return this.native; }
  protected override async scanNative() { return this.nativeResult; }
}

describe('QrScannerService', () => {
  let service: TestableQrScannerService;
  let modalCtrl: jasmine.SpyObj<ModalController>;
  let modal: jasmine.SpyObj<HTMLIonModalElement>;

  beforeEach(() => {
    modal = jasmine.createSpyObj<HTMLIonModalElement>('modal', ['present', 'onWillDismiss']);
    modal.present.and.resolveTo();
    modalCtrl = jasmine.createSpyObj<ModalController>('ModalController', ['create']);
    modalCtrl.create.and.resolveTo(modal);
    TestBed.configureTestingModule({
      providers: [{ provide: ModalController, useValue: modalCtrl }],
    });
    service = TestBed.runInInjectionContext(() => new TestableQrScannerService());
  });

  it('uses the native scanner on devices', async () => {
    service.native = true;
    expect(await service.scan()).toBe('nimbo://pagar?clabe=012180012345678901');
    expect(modalCtrl.create).not.toHaveBeenCalled();
  });

  it('opens the web scanner modal in the browser and returns its result', async () => {
    modal.onWillDismiss.and.resolveTo({ data: 'hola', role: undefined });
    expect(await service.scan()).toBe('hola');
    expect(modalCtrl.create).toHaveBeenCalled();
    expect(modal.present).toHaveBeenCalled();
  });

  it('returns null when the web scanner is closed without a result', async () => {
    modal.onWillDismiss.and.resolveTo({ data: undefined, role: 'cancel' });
    expect(await service.scan()).toBeNull();
  });
});
