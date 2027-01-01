import { createClient } from '@supabase/supabase-js';
import { env } from '../config';

// Hanya untuk kode server.
export const db = () =>
  createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
