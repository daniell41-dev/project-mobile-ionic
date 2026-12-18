# biometric-auth (plugin Capacitor propio)

Plugin Capacitor desarrollado para Nimbo que expone la **autenticación biométrica**
del dispositivo (huella / rostro).

## API

```ts
import { BiometricAuth } from 'biometric-auth';

const { available } = await BiometricAuth.isAvailable();
if (available) {
  const { verified } = await BiometricAuth.authenticate({ reason: 'Desbloquea Nimbo' });
}
```

| Método | Descripción |
|--------|-------------|
| `isAvailable()` | `{ available, reason? }` — si el dispositivo tiene biometría configurada. |
| `authenticate({ reason })` | `{ verified }` — lanza el prompt biométrico del sistema. |

## Implementaciones

- **Android** (`android/`): `androidx.biometric.BiometricPrompt` con autenticadores
  `BIOMETRIC_STRONG` (biometría de clase 3). Ver `BiometricAuthPlugin.kt`.
- **iOS**: usaría `LocalAuthentication` (Face ID / Touch ID). Pendiente de compilar
  (requiere Xcode / macOS).
- **Web** (`src/web.ts`): no hay biometría del sistema → `isAvailable: false` y
  `authenticate` resuelve `verified: true` (degradación para la demo PWA).

## Estructura

```
plugins/biometric-auth/
├── src/
│   ├── definitions.ts   # contrato (interfaz del plugin)
│   ├── web.ts           # implementación web (WebPlugin)
│   └── index.ts         # registerPlugin('BiometricAuth')
├── android/             # implementación Kotlin (BiometricPrompt + Keystore)
├── package.json
└── README.md
```

## Consumo en la app

- **TypeScript:** *path mapping* (`biometric-auth` → `plugins/biometric-auth/src/index.ts`),
  envuelto en `core/services/biometric.service.ts`.
- **Nativo:** la app lo declara como dependencia local en `package.json`
  (`"biometric-auth": "link:./plugins/biometric-auth"`). Con eso, `npx cap sync android`
  incluye el módulo `android/` (con su `build.gradle` en Kotlin) en el proyecto nativo y lo
  registra en `capacitor.plugins.json`. El workflow de CI comprueba ese registro.
- **Uso:** `AppLockService` bloquea la app al abrirla (y al volver de segundo plano tras
  30 s) si el usuario activó "Seguridad y biometría" en Perfil.

## Probarlo en el emulador de Android (sin teléfono físico)

1. En Android Studio crea un emulador (*Device Manager*) y, dentro del emulador, registra
   una huella en *Ajustes → Seguridad → Huella digital* (pide crear un PIN primero).
2. Instala el APK de debug (artifact `nimbo-debug-apk` del workflow *Build Android (APK)*):
   arrástralo sobre la ventana del emulador.
3. En Nimbo: inicia sesión → Perfil → activa "Seguridad y biometría".
4. Cierra y vuelve a abrir la app. Cuando aparezca el diálogo de huella, simula el dedo
   desde los controles del emulador: *⋯ (Extended controls) → Fingerprint → Touch sensor*.
