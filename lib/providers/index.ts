import type { PPOBProvider, PpobResult } from '../../types';

// Simulasi: sengaja tidak pernah menghasilkan token.
const simulated: PpobResult = { status: 'SUCCESS', note: 'SIMULASI - tidak ada token PLN diterbitkan' };
const mock: PPOBProvider = { purchase: async () => simulated, check: async () => simulated };

export function ppob(): PPOBProvider {
  if (process.env.PPOB_PROVIDER === 'mock' && process.env.PPOB_MODE !== 'production') return mock;
  // Adapter IAK belum dibuat; daftarkan di sini.
  throw new Error('Provider PPOB belum tersedia');
}
