# Nimbo · app de banca personal (Ionic + Angular + Capacitor)

[![CI](https://github.com/daniell41-dev/project-mobile-ionic/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/daniell41-dev/project-mobile-ionic/actions/workflows/ci.yml)
[![Deploy PWA](https://github.com/daniell41-dev/project-mobile-ionic/actions/workflows/pages.yml/badge.svg)](https://github.com/daniell41-dev/project-mobile-ionic/actions/workflows/pages.yml)
![Ionic 8](https://img.shields.io/badge/Ionic-8-3880ff?logo=ionic&logoColor=white)
![Angular 20](https://img.shields.io/badge/Angular-20-dd0031?logo=angular&logoColor=white)
![Capacitor 8](https://img.shields.io/badge/Capacitor-8-119eff?logo=capacitor&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

App móvil híbrida de banca personal construida con **Ionic 8, Angular 20 (standalone +
Signals) y Capacitor 8**. Es un proyecto de portafolio: muestra arquitectura modular,
consumo de APIs REST, integraciones nativas, almacenamiento seguro, pruebas y CI/CD.

**▶ Demo en vivo (PWA):** <https://daniell41-dev.github.io/project-mobile-ionic/>
Ábrela en el celular o en el navegador con la vista móvil. El login ya trae un usuario
de demo (`demo@nimbo.mx` / `nimbo123`).

> ⚠️ **Proyecto de demostración.** Todos los datos (saldos, tarjetas, movimientos,
> usuarios) son ficticios. No se conecta a ningún banco real. La app **no está
> publicada** en App Store ni Google Play.

### Prueba el lector de QR

En la demo: **Inicio → Enviar → ícono de QR** (arriba a la derecha). Escanea uno de estos
códigos de cobro con la cámara del celular, o súbelo como foto. La app elige al destinatario
y precarga el monto.

| Cobro de Luis Ramírez, $250.00 | Cobro de María Torres, sin monto |
|:---:|:---:|
| <img src="docs/qr/cobro-luis-250.png" width="160" alt="QR de cobro de Luis por 250 pesos"> | <img src="docs/qr/cobro-maria-sin-monto.png" width="160" alt="QR de cobro de María sin monto"> |

### Deep links

`nimbo://pagar?clabe=012180012345678901&monto=250` abre Nimbo directo en **Enviar** con el
destinatario y el monto. También `nimbo://movimientos`, `nimbo://tarjetas`, etc. Para
probarlo en el emulador de Android:

```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "nimbo://pagar?clabe=012180012345678901&monto=250" dev.daniell.projectmobileionic
```

En la PWA, el equivalente es la URL `/send?clabe=…&monto=…`.

## Capturas

| Login | Inicio | Análisis | Tarjetas (tema claro) |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/login-dark.png" width="200" alt="Pantalla de login"> | <img src="docs/screenshots/home-dark.png" width="200" alt="Pantalla de inicio con saldo y movimientos"> | <img src="docs/screenshots/stats-dark.png" width="200" alt="Análisis de gastos con gráficas"> | <img src="docs/screenshots/cards-light.png" width="200" alt="Tarjetas en tema claro"> |

## Qué demuestra este proyecto

| Área | Qué hay en el código |
|------|----------------------|
| **Angular moderno** | Componentes *standalone*, `inject()`, Signals, RxJS, lazy loading por ruta, formularios reactivos. |
| **Arquitectura** | Capas `core/ shared/ features/ tabs/`. Patrón **Repository** con dos implementaciones intercambiables (**Strategy**: en memoria o HTTP) y un **Adapter** DTO → modelo. |
| **APIs REST** | `HttpClient` + RxJS contra `apiBaseUrl`, con **MSW** interceptando en el navegador para que la demo funcione sin backend. |
| **Autenticación** | `AuthService` con token persistido, `authInterceptor` (Bearer), `authGuard` en las rutas privadas y bloqueo con huella al abrir la app (`AppLockService`). |
| **Almacenamiento seguro** | El token se guarda con `@aparajita/capacitor-secure-storage`: Keystore en Android y Keychain en iOS. |
| **Integraciones nativas** | Lector de QR (ML Kit en Android/iOS y `getUserMedia` + `jsQR` en la web), deep links `nimbo://`, Cámara, Haptics y StatusBar, con *fallback* en web. |
| **Plugin Capacitor propio** | [`plugins/biometric-auth`](./plugins/biometric-auth): API TypeScript, implementación web y módulo Android en Kotlin (`BiometricPrompt`) integrado en el build. |
| **UI y diseño** | Componentes `ion-*`, *design tokens* propios, tema claro/oscuro y gráficas con Chart.js. |
| **Pruebas** | 137 pruebas unitarias con Jasmine + Karma y 8 con Jest. |
| **CI/CD** | GitHub Actions: lint, build y pruebas en cada PR; deploy automático de la PWA a GitHub Pages; build de Android (APK debug y release con R8) en cada cambio nativo. |
| **Flujo de trabajo** | Git Flow (`feature → develop → main`), Conventional Commits, issues y PRs con revisión. |

### Estado honesto del proyecto

- ✅ La app web/PWA funciona completa con datos ficticios.
- 🟡 Biometría: el plugin propio (Kotlin) ya se compila dentro del APK y bloquea la app al
  abrirla si activas "Seguridad y biometría" en Perfil. Se prueba en el **emulador de
  Android** (no tengo un teléfono Android físico); ver
  [cómo probarlo](./plugins/biometric-auth/README.md#probarlo-en-el-emulador-de-android-sin-teléfono-físico).
- 🟡 Android: CI genera el APK de depuración y el APK/AAB de release con R8 en cada cambio
  nativo. La firma de release se activa al cargar la keystore en GitHub Secrets.
- ⬜ iOS: no se ha compilado (no tengo Mac). Está planificado compilarlo en la nube con
  un runner macOS de GitHub Actions.

## Stack

| Capa | Tecnología |
|------|------------|
| UI | Ionic 8 |
| Framework | Angular 20 (standalone, Signals) |
| Lenguaje | TypeScript 5.9 |
| Runtime nativo | Capacitor 8 (Android / iOS) |
| Datos | HttpClient + RxJS, MSW (mocks en el navegador) |
| Gráficas | Chart.js |
| QR | `@capacitor-mlkit/barcode-scanning` (nativo), `jsQR` (web) |
| Pruebas | Jasmine + Karma, Jest (`jest-preset-angular`) |
| Calidad | ESLint + `@angular-eslint` |
| CI/CD | GitHub Actions, GitHub Pages |

## Puesta en marcha

Requisitos: Node.js 22 o superior y **pnpm** (el lockfile es `pnpm-lock.yaml`; no uses
npm ni yarn).

```bash
pnpm install     # instalar dependencias
pnpm start       # servidor de desarrollo → http://localhost:8100
pnpm build       # build de producción → ./www
```

Para probar en un celular conectado a la misma red Wi-Fi:

```bash
pnpm start --host 0.0.0.0   # luego abre http://<IP-de-tu-PC>:8100 en el celular
```

### Scripts

| Script | Descripción |
|--------|-------------|
| `pnpm start` | Servidor de desarrollo (`ng serve`, puerto 8100) |
| `pnpm build` | Compila la app web a `./www` |
| `pnpm watch` | Build de desarrollo en modo *watch* |
| `pnpm test` | Pruebas unitarias con Karma (abre Chrome) |
| `pnpm test:ci` | Pruebas Karma en Chrome headless (CI) |
| `pnpm test:jest` | Pruebas con Jest |
| `pnpm lint` | ESLint |

### Compilación nativa (Capacitor)

```bash
pnpm build && npx cap sync
npx cap add android      # requiere Android SDK
npx cap open android
```

iOS requiere macOS + Xcode. Ver [`docs/02-guia-deploy-y-ci.md`](./docs/02-guia-deploy-y-ci.md).

## Estructura

```
src/app/
├── core/          # Singletons: servicios, repositorios, guards, interceptores, modelos
├── shared/        # Reutilizable: pipes y componentes presentacionales
├── features/      # Una carpeta por pantalla (páginas lazy)
├── tabs/          # Navegación principal (ion-tabs)
└── app.routes.ts
plugins/biometric-auth/   # Plugin Capacitor propio (TS + web + Kotlin)
android/                  # Proyecto nativo Android (manifest con deep links)
src/mocks/                # Handlers de MSW
src/theme/variables.scss  # Design tokens (--nimbo-*) y mapeo a --ion-*
```

## Documentación

| Documento | Contenido |
|-----------|-----------|
| [`docs/01-flujo-git-github.md`](./docs/01-flujo-git-github.md) | Flujo Git/GitHub: ramas, commits, PRs |
| [`docs/02-guia-deploy-y-ci.md`](./docs/02-guia-deploy-y-ci.md) | Deploy (PWA / nativo) y CI con GitHub Actions |
| [`docs/03-arquitectura-y-buenas-practicas.md`](./docs/03-arquitectura-y-buenas-practicas.md) | Arquitectura, convenciones, SOLID / DRY / KISS |
| [`docs/04-roadmap-y-fases.md`](./docs/04-roadmap-y-fases.md) | Roadmap por fases |
| [`docs/05-tutorial-proyecto-completo.md`](./docs/05-tutorial-proyecto-completo.md) | Recorrido detallado del código |
| [`docs/design/`](./docs/design/) | Handoff de diseño (pantallas, tokens, prototipo) |

## Autor

**Carlos Valero** · Frontend / Full Stack Developer
[LinkedIn](https://www.linkedin.com/in/daniel-valero41) · [GitHub](https://github.com/daniell41-dev)

## Licencia

[MIT](./LICENSE)
