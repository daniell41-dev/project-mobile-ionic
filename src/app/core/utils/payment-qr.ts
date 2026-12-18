/**
 * Formato de los QR de cobro de Nimbo:
 *
 *   nimbo://pagar?clabe=<18 dígitos>&monto=<importe opcional>
 *
 * El QR identifica al destinatario por su CLABE y puede traer un monto fijo.
 */
export const PAYMENT_QR_PREFIX = 'nimbo://pagar';

export interface PaymentQr {
  clabe: string;
  /** Monto en MXN, o null si el QR no fija un monto. */
  amount: number | null;
}

const CLABE_RE = /^\d{18}$/;
const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;

/** Construye el texto de un QR de cobro. */
export function buildPaymentQr(clabe: string, amount?: number): string {
  const params = new URLSearchParams({ clabe });
  if (amount !== undefined) params.set('monto', amount.toFixed(2));
  return `${PAYMENT_QR_PREFIX}?${params.toString()}`;
}

/** Interpreta un QR de cobro. Devuelve null si no es un QR válido de Nimbo. */
export function parsePaymentQr(text: string): PaymentQr | null {
  const raw = text.trim();
  if (!raw.startsWith(`${PAYMENT_QR_PREFIX}?`)) return null;

  const params = new URLSearchParams(raw.slice(PAYMENT_QR_PREFIX.length + 1));
  const clabe = params.get('clabe') ?? '';
  if (!CLABE_RE.test(clabe)) return null;

  const monto = params.get('monto');
  if (monto === null) return { clabe, amount: null };
  if (!AMOUNT_RE.test(monto)) return null;

  const amount = Number(monto);
  return amount > 0 ? { clabe, amount } : null;
}
