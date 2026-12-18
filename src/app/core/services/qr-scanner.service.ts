import { inject, Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BarcodeFormat, BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { ModalController } from '@ionic/angular/standalone';
import { QrScannerModalComponent } from '../../shared/components/qr-scanner-modal/qr-scanner-modal.component';

/** Error con un mensaje listo para mostrar al usuario. */
export class QrScannerError extends Error {}

/**
 * Lector de códigos QR con dos implementaciones (Strategy):
 *  - **Nativo (Android/iOS):** `@capacitor-mlkit/barcode-scanning` con la interfaz
 *    de escaneo del sistema (ML Kit / Google Code Scanner).
 *  - **Web/PWA:** modal propio con `getUserMedia` + `jsQR`, para que el lector
 *    también funcione en la demo abierta desde un iPhone o un PC.
 *
 * Devuelve el texto del QR, o null si el usuario cancela.
 */
@Injectable({ providedIn: 'root' })
export class QrScannerService {
  private modal = inject(ModalController);

  async scan(): Promise<string | null> {
    return this.isNative() ? this.scanNative() : this.scanWeb();
  }

  protected isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  protected async scanNative(): Promise<string | null> {
    if (Capacitor.getPlatform() === 'android') {
      const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
      if (!available) {
        // El módulo de Google Play Services se descarga una sola vez.
        await BarcodeScanner.installGoogleBarcodeScannerModule();
        throw new QrScannerError('Estamos preparando el lector de QR. Inténtalo de nuevo en unos segundos.');
      }
    }
    try {
      const { barcodes } = await BarcodeScanner.scan({ formats: [BarcodeFormat.QrCode] });
      return barcodes[0]?.rawValue ?? null;
    } catch (err) {
      if (String((err as Error)?.message ?? err).toLowerCase().includes('cancel')) return null;
      throw new QrScannerError('No pudimos abrir el lector de QR.');
    }
  }

  protected async scanWeb(): Promise<string | null> {
    const modal = await this.modal.create({ component: QrScannerModalComponent });
    await modal.present();
    const { data } = await modal.onWillDismiss<string | null>();
    return data ?? null;
  }
}
