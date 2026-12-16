import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AppSettingsProvider } from '@/lib/app-settings';
import { TermsModal } from '@/components/terms-modal';
import { TopBar, SideNav } from '@/components/navigation';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CreatorJiyū — Libertad creativa y moderación transparente',
  description:
    'Red social moderna para creadores: publica videos, imágenes y shorts con moderación transparente y descargas libres.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className={inter.className}>
        <AppSettingsProvider>
          <TopBar />
          <SideNav />
          <main className="lg:pl-60 min-h-[calc(100vh-3.5rem)]">{children}</main>
          <TermsModal />
        </AppSettingsProvider>
      </body>
    </html>
  );
}
