import type { ReactNode } from 'react';
export const metadata = { title: 'ListrikMurah.id' };
export default function Layout({ children }: { children: ReactNode }) {
  return (<html lang="id"><body style={{ background: '#0b0b0b', color: '#d4af37', fontFamily: 'sans-serif' }}>{children}</body></html>);
}
