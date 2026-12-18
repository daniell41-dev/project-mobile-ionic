import { buildPaymentQr, parsePaymentQr } from './payment-qr';

const CLABE = '012180012345678901';

describe('payment-qr', () => {
  it('builds a QR with CLABE and amount', () => {
    expect(buildPaymentQr(CLABE, 250)).toBe(`nimbo://pagar?clabe=${CLABE}&monto=250.00`);
  });

  it('builds a QR without amount', () => {
    expect(buildPaymentQr(CLABE)).toBe(`nimbo://pagar?clabe=${CLABE}`);
  });

  it('parses a QR with amount', () => {
    expect(parsePaymentQr(`nimbo://pagar?clabe=${CLABE}&monto=99.5`)).toEqual({ clabe: CLABE, amount: 99.5 });
  });

  it('parses a QR without amount', () => {
    expect(parsePaymentQr(`  nimbo://pagar?clabe=${CLABE}  `)).toEqual({ clabe: CLABE, amount: null });
  });

  it('round-trips what buildPaymentQr produces', () => {
    expect(parsePaymentQr(buildPaymentQr(CLABE, 1234.56))).toEqual({ clabe: CLABE, amount: 1234.56 });
  });

  it('rejects text that is not a Nimbo payment QR', () => {
    expect(parsePaymentQr('https://example.com')).toBeNull();
    expect(parsePaymentQr('nimbo://otro?clabe=' + CLABE)).toBeNull();
  });

  it('rejects an invalid CLABE', () => {
    expect(parsePaymentQr('nimbo://pagar?clabe=123')).toBeNull();
    expect(parsePaymentQr('nimbo://pagar?monto=10')).toBeNull();
  });

  it('rejects invalid or non-positive amounts', () => {
    expect(parsePaymentQr(`nimbo://pagar?clabe=${CLABE}&monto=abc`)).toBeNull();
    expect(parsePaymentQr(`nimbo://pagar?clabe=${CLABE}&monto=1.234`)).toBeNull();
    expect(parsePaymentQr(`nimbo://pagar?clabe=${CLABE}&monto=0`)).toBeNull();
    expect(parsePaymentQr(`nimbo://pagar?clabe=${CLABE}&monto=-5`)).toBeNull();
  });
});
