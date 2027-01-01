export function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Env ${name} belum diisi`);
  return v;
}
export function assertSafeConfig(e: Record<string, string | undefined> = process.env) {
  const live = e.PAYMENT_MODE === 'production';
  if (e.PAYMENT_MODE !== e.PPOB_MODE) throw new Error('PAYMENT_MODE dan PPOB_MODE harus sama');
  if (live && e.TRANSACTIONS_ENABLED !== 'true') throw new Error('Transaksi produksi belum diaktifkan');
  if (live && (e.PAYMENT_PROVIDER === 'mock' || e.PPOB_PROVIDER === 'mock'))
    throw new Error('Mock dilarang di produksi');
}
