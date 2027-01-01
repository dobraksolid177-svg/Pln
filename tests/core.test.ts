import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { price, validMeter } from '../lib/pricing.ts';
import { assertSafeConfig } from '../lib/config.ts';
import { parseNotification } from '../lib/payments/midtrans.ts';

test('harga tidak di bawah modal', () => {
  assert.equal(price({ cost: 50000, margin: 2000, discount: 500 }), 51500);
  assert.equal(price({ cost: 50000, margin: 2000, discount: 9000 }), 50000);
  assert.throws(() => price({ cost: 0, margin: 0, discount: 0 }));
});
test('nomor meter', () => { assert.ok(validMeter('12345678901')); assert.ok(!validMeter('123')); });
test('konfigurasi berbahaya ditolak', () => {
  assert.throws(() => assertSafeConfig({ PAYMENT_MODE: 'sandbox', PPOB_MODE: 'production' }));
  assert.throws(() => assertSafeConfig({ PAYMENT_MODE: 'production', PPOB_MODE: 'production' }));
});
test('signature webhook', () => {
  const b = { order_id: 'a', status_code: '200', gross_amount: '51500.00', transaction_status: 'settlement' };
  const signature_key = createHash('sha512').update('a20051500.00kunci').digest('hex');
  assert.equal(parseNotification({ ...b, signature_key }, 'kunci')?.status, 'PAID');
  assert.equal(parseNotification({ ...b, signature_key, gross_amount: '1.00' }, 'kunci'), null);
});
