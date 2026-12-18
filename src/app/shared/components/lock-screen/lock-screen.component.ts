import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { fingerPrint, lockClosed } from 'ionicons/icons';
import { AppLockService } from '../../../core/services/app-lock.service';

/**
 * Pantalla de bloqueo que cubre la app mientras `AppLockService.locked()` es
 * true. Lanza el prompt de huella al aparecer y ofrece entrar con contraseña.
 */
@Component({
  selector: 'app-lock-screen',
  templateUrl: 'lock-screen.component.html',
  styleUrls: ['lock-screen.component.scss'],
  imports: [IonIcon],
})
export class LockScreenComponent implements OnInit {
  private lock = inject(AppLockService);
  private router = inject(Router);

  readonly failed = signal(false);
  readonly verifying = signal(false);

  constructor() {
    addIcons({ fingerPrint, lockClosed });
  }

  ngOnInit(): void {
    void this.unlock();
  }

  async unlock(): Promise<void> {
    if (this.verifying()) return;
    this.verifying.set(true);
    const ok = await this.lock.unlock();
    this.verifying.set(false);
    this.failed.set(!ok);
  }

  async usePassword(): Promise<void> {
    await this.lock.usePassword();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
