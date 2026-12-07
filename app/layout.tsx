import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'GameFrom | Oyun Dünyasının Pazaryeri',
  description: 'Oyun parası, hesaplar ve dijital oyun ürünleri için GameFrom pazaryeri.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
