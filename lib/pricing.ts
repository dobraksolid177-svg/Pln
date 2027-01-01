export function price(p: { cost: number; margin: number; discount: number }, fee = 0): number {
  const values = [p.cost, p.margin, p.discount, fee];
  if (!values.every((v) => Number.isInteger(v) && v >= 0) || p.cost === 0) throw new Error('Harga tidak valid');
  // Diskon tidak boleh menembus modal + biaya.
  return Math.max(p.cost + fee, p.cost + p.margin + fee - p.discount);
}
export const validMeter = (m: unknown): m is string => typeof m === 'string' && /^\d{11,12}$/.test(m);
