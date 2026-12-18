import { inject, Injectable, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { filter, take } from 'rxjs';
import { deepLinkToRoute } from '../utils/deep-link';

/**
 * Abre la pantalla correcta cuando la app se lanza desde un enlace `nimbo://…`
 * (p. ej. un cobro compartido por WhatsApp). Solo aplica en nativo: en la web
 * las mismas rutas ya son URLs normales (`/send?clabe=…`).
 *
 * El scheme se declara en `android/app/src/main/AndroidManifest.xml`.
 */
@Injectable({ providedIn: 'root' })
export class DeepLinkService {
  private router = inject(Router);
  private zone = inject(NgZone);

  async init(): Promise<void> {
    if (!this.isNative()) return;

    // App en segundo plano o abierta: llega un evento por cada enlace.
    await App.addListener('appUrlOpen', ({ url }) => this.open(url));

    // Arranque en frío desde un enlace: esperar a la primera navegación.
    const launch = await App.getLaunchUrl();
    if (launch?.url) {
      this.router.events
        .pipe(filter(e => e instanceof NavigationEnd), take(1))
        .subscribe(() => this.open(launch.url));
    }
  }

  /** Navega a la ruta del enlace. Devuelve false si el enlace no es válido. */
  open(url: string): boolean {
    const route = deepLinkToRoute(url);
    if (!route) return false;
    this.zone.run(() => void this.router.navigateByUrl(route));
    return true;
  }

  protected isNative(): boolean {
    return Capacitor.isNativePlatform();
  }
}
