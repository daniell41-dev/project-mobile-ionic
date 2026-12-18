import {
  AfterViewInit, Component, ElementRef, inject, OnDestroy, signal, viewChild,
} from '@angular/core';
import {
  IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { close, imageOutline } from 'ionicons/icons';

/** Lado máximo (px) del fotograma que se analiza: suficiente para un QR y barato. */
const MAX_FRAME_SIDE = 640;

type Decoder = (data: Uint8ClampedArray, width: number, height: number) => string | null;

/**
 * Lector de QR para la web/PWA: cámara con `getUserMedia` + decodificación con
 * `jsQR` (cargado bajo demanda). También permite subir una foto del QR, útil en
 * un PC sin cámara. Se cierra devolviendo el texto leído.
 */
@Component({
  selector: 'app-qr-scanner-modal',
  templateUrl: 'qr-scanner-modal.component.html',
  styleUrls: ['qr-scanner-modal.component.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent],
})
export class QrScannerModalComponent implements AfterViewInit, OnDestroy {
  private modal = inject(ModalController);

  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  readonly error = signal<string | null>(null);
  readonly cameraReady = signal(false);

  private stream: MediaStream | null = null;
  private frameId: number | null = null;
  private canvas = document.createElement('canvas');
  private decoder: Decoder | null = null;

  constructor() {
    addIcons({ close, imageOutline });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.loadDecoder();
    await this.startCamera();
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }

  cancel(): void {
    void this.modal.dismiss(null, 'cancel');
  }

  /** Lee un QR desde una imagen elegida por el usuario. */
  async onFile(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      const text = this.decode(bitmap, bitmap.width, bitmap.height);
      bitmap.close();
      if (text) this.finish(text);
      else this.error.set('No encontramos un código QR en esa imagen.');
    } catch {
      this.error.set('No pudimos leer esa imagen.');
    }
  }

  private async loadDecoder(): Promise<void> {
    const { default: jsQR } = await import('jsqr');
    this.decoder = (data, w, h) => jsQR(data, w, h, { inversionAttempts: 'dontInvert' })?.data ?? null;
  }

  private async startCamera(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.error.set('Tu navegador no permite usar la cámara. Puedes subir una foto del QR.');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      const video = this.video().nativeElement;
      video.srcObject = this.stream;
      await video.play();
      this.cameraReady.set(true);
      this.scanLoop();
    } catch {
      this.error.set('No pudimos acceder a la cámara. Revisa los permisos o sube una foto del QR.');
    }
  }

  private scanLoop(): void {
    const video = this.video().nativeElement;
    if (video.readyState >= video.HAVE_ENOUGH_DATA) {
      const text = this.decode(video, video.videoWidth, video.videoHeight);
      if (text) {
        this.finish(text);
        return;
      }
    }
    this.frameId = requestAnimationFrame(() => this.scanLoop());
  }

  private decode(source: CanvasImageSource, width: number, height: number): string | null {
    if (!this.decoder || !width || !height) return null;
    const scale = Math.min(1, MAX_FRAME_SIDE / Math.max(width, height));
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, w, h);
    return this.decoder(ctx.getImageData(0, 0, w, h).data, w, h);
  }

  private finish(text: string): void {
    this.stopCamera();
    void this.modal.dismiss(text, 'scanned');
  }

  private stopCamera(): void {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    this.frameId = null;
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
  }
}
