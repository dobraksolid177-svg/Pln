export type Order = { id: string; meter: string; provider_sku: string; amount: number; status: string };
export type PpobResult = { status: 'SUCCESS' | 'FAILED' | 'PENDING'; token?: string; note?: string };
export interface PPOBProvider {
  purchase(o: Order): Promise<PpobResult>;
  check(o: Order): Promise<PpobResult>;
}
export type PaymentEvent = { orderId: string; amount: number; status: 'PAID' | 'EXPIRED' | 'PENDING' };
export interface PaymentProvider {
  create(o: { id: string; amount: number }): Promise<string>;
  verify(body: unknown): PaymentEvent | null;
}
