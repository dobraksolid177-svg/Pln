import { assertSafeConfig } from '../../../../lib/config';
import { fulfill } from '../../../../lib/fulfill';
import { payment } from '../../../../lib/payments';
import { db } from '../../../../lib/supabase/admin';

export async function POST(req: Request) {
  try {
    assertSafeConfig();
    const event = payment().verify(await req.json().catch(() => null));
    if (!event) return new Response('Signature tidak valid', { status: 401 });
    const s = db();
    const { data: order, error } = await s.from('orders').select('id,amount').eq('id', event.orderId).maybeSingle();
    if (error) throw error;
    if (!order) return new Response('OK');
    if (order.amount !== event.amount) return new Response('Nominal tidak cocok', { status: 400 });
    if (event.status !== 'PENDING') {
      const from = event.status === 'PAID' ? ['PENDING_PAYMENT', 'EXPIRED'] : ['PENDING_PAYMENT'];
      const { error: e } = await s.from('orders')
        .update({ status: event.status, updated_at: new Date().toISOString() })
        .eq('id', order.id).in('status', from);
      if (e) throw e;
    }
    if (event.status === 'PAID') await fulfill(order.id);
    return new Response('OK');
  } catch (e) {
    console.error(e);
    return new Response('Error', { status: 500 }); // Midtrans akan mencoba lagi
  }
}
