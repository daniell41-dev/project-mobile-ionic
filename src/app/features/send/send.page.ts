import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonSearchbar, IonList, IonItem, IonLabel, IonAvatar,
  IonFooter, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, qrCodeOutline } from 'ionicons/icons';
import { DataService } from '../../core/services/data.service';
import { HapticsService } from '../../core/services/haptics.service';
import { QrScannerError, QrScannerService } from '../../core/services/qr-scanner.service';
import { PAYMENT_QR_PREFIX, PaymentQr, parsePaymentQr } from '../../core/utils/payment-qr';
import { Contact } from '../../core/models/contact.model';
import { CurrencyMxnPipe } from '../../shared/pipes/currency-mxn.pipe';

@Component({
  selector: 'app-send',
  templateUrl: 'send.page.html',
  styleUrls: ['send.page.scss'],
  imports: [
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonButton, IonSearchbar, IonList, IonItem, IonLabel, IonAvatar,
    IonFooter, IonIcon, CurrencyMxnPipe,
  ],
})
export class SendPage implements OnInit {
  data = inject(DataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private haptics = inject(HapticsService);
  private scanner = inject(QrScannerService);
  private toast = inject(ToastController);

  selectedContact = signal<Contact | null>(null);
  amount = signal<string>('0');
  step = signal<1 | 2>(1);
  contactQuery = signal<string>('');

  readonly filteredContacts = computed<Contact[]>(() => {
    const q = this.contactQuery().trim().toLowerCase();
    const contacts = this.data.contacts();
    if (!q) return contacts;
    return contacts.filter(c =>
      c.name.toLowerCase().includes(q) || c.bank.toLowerCase().includes(q)
    );
  });

  // Filas del teclado numérico (estructura 4×3 correcta)
  readonly PAD_ROWS = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'del'],
  ];

  constructor() {
    addIcons({ arrowBackOutline, qrCodeOutline });
  }

  /**
   * Cobro recibido por URL (`/send?clabe=…&monto=…`), p. ej. desde un deep link
   * `nimbo://pagar?…`. Se valida igual que un QR.
   */
  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const clabe = params.get('clabe');
    if (!clabe) return;
    const query = new URLSearchParams({ clabe });
    const monto = params.get('monto');
    if (monto) query.set('monto', monto);
    const qr = parsePaymentQr(`${PAYMENT_QR_PREFIX}?${query.toString()}`);
    if (qr) this.applyPayment(qr);
  }

  get amountNumber(): number {
    return parseFloat(this.amount()) || 0;
  }

  selectContact(c: Contact): void {
    this.selectedContact.set(c);
    this.step.set(2);
  }

  pressKey(key: string): void {
    const cur = this.amount();
    if (key === 'del') {
      this.amount.set(cur.length > 1 ? cur.slice(0, -1) : '0');
    } else if (key === '.' && cur.includes('.')) {
      return;
    } else if (cur === '0' && key !== '.') {
      this.amount.set(key);
    } else {
      const parts = cur.split('.');
      if (parts[1]?.length >= 2) return;
      this.amount.set(cur + key);
    }
  }

  /**
   * Escanea un QR de cobro de Nimbo (`nimbo://pagar?clabe=…&monto=…`): elige al
   * contacto por su CLABE y, si el QR trae monto, lo precarga.
   */
  async scanQr(): Promise<void> {
    let text: string | null;
    try {
      text = await this.scanner.scan();
    } catch (err) {
      const message = err instanceof QrScannerError ? err.message : 'No pudimos abrir el lector de QR.';
      await this.showToast(message);
      return;
    }
    if (!text) return;

    const qr = parsePaymentQr(text);
    if (!qr) {
      await this.showToast('Este QR no es un cobro de Nimbo.');
      return;
    }
    if (!this.applyPayment(qr)) {
      await this.showToast('No encontramos a ese destinatario en tus contactos.');
      return;
    }
    void this.haptics.success();
  }

  /** Elige al contacto del cobro y precarga el monto. False si no es un contacto. */
  private applyPayment(qr: PaymentQr): boolean {
    const contact = this.data.contacts().find(c => c.clabe === qr.clabe);
    if (!contact) return false;
    this.selectContact(contact);
    this.amount.set(qr.amount !== null ? String(qr.amount) : '0');
    return true;
  }

  confirmSend(): void {
    void this.haptics.success();
    this.router.navigateByUrl('/send/done');
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toast.create({ message, duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
