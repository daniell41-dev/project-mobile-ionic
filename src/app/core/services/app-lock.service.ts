import { inject, Injectable, signal } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { AuthService } from './auth.service';
import { BiometricService } from './biometric.service';

/** Tiempo en segundo plano a partir del cual se vuelve a pedir la huella. */
export const RELOCK_AFTER_MS = 30_000;

/**
 * Bloqueo de la app con biometría.
 *
 * Si hay sesión y el usuario activó "Seguridad y biometría" en Perfil, la app
 * arranca bloqueada y pide la huella. También se bloquea al volver de segundo
 * plano tras {@link RELOCK_AFTER_MS}. En web el plugin informa que no hay
 * biometría, así que la app nunca se bloquea en la demo PWA.
 */
@Injectable({ providedIn: 'root' })
export class AppLockService {
  private auth = inject(AuthService);
  private biometric = inject(BiometricService);

  private readonly _locked = signal(false);
  readonly locked = this._locked.asReadonly();

  private backgroundAt: number | null = null;

  /** Arranque: evalúa el bloqueo y escucha pausa/reanudación en nativo. */
  async init(): Promise<void> {
    if (this.isNative()) {
      await this.addLifecycleListeners();
    }
    await this.lockIfRequired();
  }

  /** Bloquea si hay sesión, la biometría está activada y el equipo la soporta. */
  async lockIfRequired(): Promise<void> {
    if (!this.auth.isAuthenticated()) return;
    await this.biometric.loadSetting();
    if (!this.biometric.enabled()) return;
    if (!(await this.biometric.isAvailable())) return;
    this._locked.set(true);
  }

  /** La app pasa a segundo plano. */
  onPause(now = Date.now()): void {
    this.backgroundAt = now;
  }

  /** La app vuelve a primer plano: re-bloquea si estuvo fuera demasiado tiempo. */
  async onResume(now = Date.now()): Promise<void> {
    if (this.backgroundAt === null) return;
    const elapsed = now - this.backgroundAt;
    this.backgroundAt = null;
    if (elapsed >= RELOCK_AFTER_MS) {
      await this.lockIfRequired();
    }
  }

  /** Pide la huella; si es correcta, desbloquea. */
  async unlock(): Promise<boolean> {
    const verified = await this.biometric.verify('Desbloquea Nimbo');
    if (verified) this._locked.set(false);
    return verified;
  }

  /** Alternativa a la huella: cierra la sesión para entrar con contraseña. */
  async usePassword(): Promise<void> {
    await this.auth.logout();
    this._locked.set(false);
  }

  protected isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  protected async addLifecycleListeners(): Promise<void> {
    await App.addListener('pause', () => this.onPause());
    await App.addListener('resume', () => void this.onResume());
  }
}
