import { assertSafeConfig } from '../../../lib/config';
import { payment } from '../../../lib/payments';
import { price, validMeter } from '../../../lib/pricing';
import { db } from '../../../lib/supabase/admin';

export async function POST(req: Request) {
  const key = req.headers.get('idempotency-key');
  const body = await req.json().catch(() => null);
  if (!key || key.length < 16 || !validMeter(body?.meter) || typeof body?.sku !== 'string')
    return Response.json({ error: 'Data tidak valid' }, { status: 400 });
  try {
    assertSafeConfig();
    const s = db();
    const { data: p } = await s.from('products').select().eq('sku', body.sku).eq('active', true).maybeSingle();
    if (!p) return Response.json({ error: 'Produk tidak tersedia' }, { status: 404 });
    const pay = payment();
    const { data: order, error } = await s.from('orders').insert({
      idempotency_key: key, sku: p.sku, provider_sku: p.provider_sku, meter: body.meter,
      amount: price(p), cost: p.cost,
    }).select().single();
    if (error?.code === '23505') return Response.json({ error: 'Pesanan sudah dibuat' }, { status: 409 });
    if (error) throw error;
    const url = await pay.create(order);
    await s.from('orders').update({ payment_url: url }).eq('id', order.id);
    return Response.json({ id: order.id, paymentUrl: url }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Layanan belum tersedia' }, { status: 503 });
  }
}
