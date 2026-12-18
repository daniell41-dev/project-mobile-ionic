import { parsePaymentQr } from './payment-qr';

export const DEEP_LINK_SCHEME = 'nimbo://';

/** Destinos simples: `nimbo://<destino>` → ruta de la app. */
const SIMPLE_ROUTES: Record<string, string> = {
  inicio: '/tabs/home',
  movimientos: '/tabs/transactions',
  tarjetas: '/tabs/cards',
  analisis: '/tabs/stats',
  perfil: '/tabs/profile',
  notificaciones: '/notifications',
  enviar: '/send',
};

/**
 * Traduce un deep link de Nimbo a una ruta interna. Devuelve null si el enlace
 * no es de Nimbo o no es válido.
 *
 *  - `nimbo://pagar?clabe=…&monto=…` → `/send?clabe=…&monto=…` (mismo formato que el QR)
 *  - `nimbo://movimientos/<id>`       → `/transactions/<id>`
 *  - `nimbo://inicio`, `nimbo://tarjetas`, … → la pestaña correspondiente
 */
export function deepLinkToRoute(url: string): string | null {
  const raw = url.trim();
  if (!raw.toLowerCase().startsWith(DEEP_LINK_SCHEME)) return null;

  const rest = raw.slice(DEEP_LINK_SCHEME.length);
  const [pathPart, query = ''] = rest.split('?', 2);
  const [target = '', ...segments] = pathPart.split('/').filter(Boolean);
  const destination = target.toLowerCase();

  if (destination === 'pagar') {
    const qr = parsePaymentQr(raw);
    if (!qr) return null;
    const params = new URLSearchParams({ clabe: qr.clabe });
    if (qr.amount !== null) params.set('monto', qr.amount.toFixed(2));
    return `/send?${params.toString()}`;
  }

  if (destination === 'movimientos' && segments.length === 1) {
    return `/transactions/${encodeURIComponent(segments[0])}`;
  }

  if (segments.length === 0 && !query && destination in SIMPLE_ROUTES) {
    return SIMPLE_ROUTES[destination];
  }
  return null;
}
