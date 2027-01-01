import { env } from '../config';
import { midtrans } from './midtrans';

export function payment() {
  if (process.env.PAYMENT_PROVIDER !== 'midtrans') throw new Error('Set PAYMENT_PROVIDER=midtrans');
  return midtrans(env('PAYMENT_GATEWAY_SECRET'), process.env.PAYMENT_MODE === 'production');
}
