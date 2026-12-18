import { deepLinkToRoute } from './deep-link';

const CLABE = '012180012345678901';

describe('deepLinkToRoute', () => {
  it('maps a payment link to the send screen with CLABE and amount', () => {
    expect(deepLinkToRoute(`nimbo://pagar?clabe=${CLABE}&monto=250`)).toBe(`/send?clabe=${CLABE}&monto=250.00`);
  });

  it('maps a payment link without amount', () => {
    expect(deepLinkToRoute(`nimbo://pagar?clabe=${CLABE}`)).toBe(`/send?clabe=${CLABE}`);
  });

  it('rejects an invalid payment link', () => {
    expect(deepLinkToRoute('nimbo://pagar?clabe=123')).toBeNull();
  });

  it('maps tab destinations', () => {
    expect(deepLinkToRoute('nimbo://inicio')).toBe('/tabs/home');
    expect(deepLinkToRoute('nimbo://movimientos')).toBe('/tabs/transactions');
    expect(deepLinkToRoute('nimbo://tarjetas/')).toBe('/tabs/cards');
    expect(deepLinkToRoute('nimbo://analisis')).toBe('/tabs/stats');
    expect(deepLinkToRoute('NIMBO://Perfil')).toBe('/tabs/profile');
  });

  it('maps a transaction detail link', () => {
    expect(deepLinkToRoute('nimbo://movimientos/t1')).toBe('/transactions/t1');
  });

  it('ignores other schemes and unknown destinations', () => {
    expect(deepLinkToRoute('https://nimbo.mx/pagar')).toBeNull();
    expect(deepLinkToRoute('nimbo://desconocido')).toBeNull();
    expect(deepLinkToRoute('nimbo://')).toBeNull();
    expect(deepLinkToRoute('nimbo://inicio/extra')).toBeNull();
  });
});
