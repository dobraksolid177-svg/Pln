import { db } from './supabase/admin';
import { ppob } from './providers';
import type { Order, PpobResult } from '../types';

async function save(id: string, r: PpobResult) {
  const { error } = await db().from('orders').update({
    status: r.status === 'PENDING' ? 'PROCESSING' : r.status,
    token: r.token ?? null, note: r.note ?? null, updated_at: new Date().toISOString(),
  }).eq('id', id).eq('status', 'PROCESSING');
  if (error) throw error;
}

export async function fulfill(id: string) {
  const provider = ppob();
  // Klaim atomik: hanya satu proses yang boleh membeli.
  const { data, error } = await db().from('orders')
    .update({ status: 'PROCESSING', updated_at: new Date().toISOString() })
    .eq('id', id).eq('status', 'PAID').select().maybeSingle();
  if (error) throw error;
  // Jika purchase gagal karena jaringan, status tetap PROCESSING dan hanya dicek ulang.
  if (data) await save(id, await provider.purchase(data as Order));
}

export async function recheck(order: Order) {
  await save(order.id, await ppob().check(order));
}
