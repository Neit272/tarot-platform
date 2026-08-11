'use client';

import { Playfair_Display, Be_Vietnam_Pro, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { useTarotStore } from '@/lib/store/useTarotStore';
import CosmicBackground from '@/components/canvas/CosmicBackground';

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-serif-display',
  display: 'swap',
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-body-vietnam',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jakarta',
  display: 'swap',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = useTarotStore((state) => state.theme);

  return (
    <html 
      lang="vi" 
      suppressHydrationWarning 
      className={`${playfair.variable} ${beVietnam.variable} ${jakarta.variable} ${theme}`}
    >
      <head>
        <title>Tinh Vân Tarot - Không Bốc Phét, Chỉ Bốc Bài!</title>
        <meta name="description" content="Tinh Vân Tarot. Không bốc phét, chỉ bốc bài." />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body 
        suppressHydrationWarning 
        className="relative bg-[var(--bg-main)] text-[var(--text-main)] min-h-screen flex flex-col font-sans antialiased selection:bg-neutral-500/20"
      >
        <CosmicBackground />
        <div className="relative z-10 flex-1 flex flex-col min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
