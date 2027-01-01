import { assertSafeConfig, env } from '../../../lib/config';
import { fulfill, recheck } from '../../../lib/fulfill';
import { db } from '../../../lib/supabase/admin';

export async function GET(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${env('CRON_SECRET')}`)
    return new Response('Unauthorized', { status: 401 });
  assertSafeConfig();
  const { data, error } = await db().from('orders').select()
    .in('status', ['PAID', 'PROCESSING']).order('updated_at').limit(10);
  if (error) return new Response('Error', { status: 500 });
  const results = await Promise.allSettled(
    data.map((o) => (o.status === 'PAID' ? fulfill(o.id) : recheck(o))));
  return Response.json({ checked: results.length, failed: results.filter((r) => r.status === 'rejected').length });
}
