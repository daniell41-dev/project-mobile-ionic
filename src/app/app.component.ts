import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cash, musicalNotes, bagHandle, car, storefront, shieldCheckmark,
  flag, documentText, flame, restaurant, ticket, receipt, swapHorizontal,
} from 'ionicons/icons';
import { AppLockService } from './core/services/app-lock.service';
import { LockScreenComponent } from './shared/components/lock-screen/lock-screen.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, LockScreenComponent],
})
export class AppComponent {
  /** Bloqueo biométrico: cuando está activo, la pantalla de bloqueo cubre la app. */
  readonly lock = inject(AppLockService);

  constructor() {
    // Iconos de categoría/notificación que se resuelven dinámicamente desde los
    // datos (DataService). Se registran una sola vez, disponibles en toda la app.
    addIcons({
      cash, musicalNotes, bagHandle, car, storefront, shieldCheckmark,
      flag, documentText, flame, restaurant, ticket, receipt, swapHorizontal,
    });
  }
}
