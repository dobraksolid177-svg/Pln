# ListrikMurah.id - tahap 1: fondasi transaksi
Belum siap berjualan. Belum ada: login, dashboard, admin, halaman pembelian, adapter IAK, rate limiting, ESLint.

## Menjalankan
1. `npm install`, lalu `npm test`, `npm run typecheck`, `npm run build`. Commit `package-lock.json`.
2. Supabase: buat proyek, jalankan `supabase/schema.sql` di SQL Editor, isi URL dan key.
3. Salin `.env.example` ke `.env.local`.
4. Midtrans sandbox: PAYMENT_PROVIDER=midtrans, isi Server Key di PAYMENT_GATEWAY_SECRET.
   Notification URL: `https://DOMAIN/api/webhooks/midtrans`.
5. Vercel: push ke GitHub, Import, isi Environment Variables yang sama.

## Uji transaksi sandbox
Tambah satu produk di tabel `products` (active=true), lalu POST `/api/orders`
dengan header `Idempotency-Key` (min. 16 karakter) dan body `{"sku":"...","meter":"12345678901"}`.
Buka paymentUrl, bayar dengan simulator Midtrans. PPOB mock tidak menghasilkan token.

## Pengecekan status
GET `/api/cron` dengan `Authorization: Bearer CRON_SECRET`. Penjadwalan belum dikonfigurasi.
