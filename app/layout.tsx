
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import GlobalNotifications from './GlobalNotifications';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'GameFrom | Türkiye’nin Oyun Pazaryeri',
    template: '%s | GameFrom',
  },
  description:
    'Oyun hesapları, oyun paraları, skinler ve dijital oyun ürünleri için GameFrom pazaryeri.',
  applicationName: 'GameFrom',
  keywords: [
    'GameFrom',
    'oyun pazaryeri',
    'oyun hesapları',
    'oyun parası',
    'skin',
    'dijital oyun ürünleri',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>
        {children}
        <GlobalNotifications />
      </body>
    </html>
  );
}
