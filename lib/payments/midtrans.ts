import { createHash, timingSafeEqual } from 'node:crypto';
import type { PaymentEvent, PaymentProvider } from '../../types';

export function parseNotification(body: unknown, serverKey: string): PaymentEvent | null {
  const b = (body ?? {}) as Record<string, string>;
  const expected = createHash('sha512')
    .update(`${b.order_id}${b.status_code}${b.gross_amount}${serverKey}`).digest('hex');
  const given = Buffer.from(String(b.signature_key ?? ''));
  if (!serverKey || given.length !== expected.length || !timingSafeEqual(given, Buffer.from(expected))) return null;
  const s = b.transaction_status;
  const paid = s === 'settlement' || (s === 'capture' && b.fraud_status === 'accept');
  const dead = s === 'expire' || s === 'cancel' || s === 'deny';
  return { orderId: b.order_id, amount: Number(b.gross_amount), status: paid ? 'PAID' : dead ? 'EXPIRED' : 'PENDING' };
}

export function midtrans(serverKey: string, production: boolean): PaymentProvider {
  const base = production ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
  return {
    async create(o) {
      const res = await fetch(`${base}/snap/v1/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', Accept: 'application/json',
          Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`,
        },
        body: JSON.stringify({ transaction_details: { order_id: o.id, gross_amount: o.amount } }),
        signal: AbortSignal.timeout(10_000),
      });
      const data = (await res.json()) as { redirect_url?: string };
      if (!res.ok || !data.redirect_url) throw new Error('Midtrans menolak transaksi');
      return data.redirect_url;
    },
    verify: (body) => parseNotification(body, serverKey),
  };
}
