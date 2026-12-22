import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { Car, ExternalLink } from 'lucide-react';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || 'http://localhost:3000/shop';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: 'ApexGear Car Explorer — Vehicle Generations & Trims',
  description:
    'Browse car brands, model release timelines, generations, engine variants, and multi-angle reference photos.',
  icons: {
    icon: [{ url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' }],
    shortcut: `${BASE_PATH}/favicon.svg`,
  },
};

/**
 * Root layout for the standalone Car Explorer application with dark carbon styling,
 * a sticky top navigation bar, and consistent responsive side padding.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-dvh flex-col bg-carbon-950 text-slate-100 antialiased`}>
        <header className="sticky top-0 z-40 border-b border-carbon-700/80 bg-carbon-950/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-12">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <Car className="h-5 w-5" />
                </span>
                <span>
                  Apex<span className="text-brand-500">Gear</span>{' '}
                  <span className="text-xs font-medium text-slate-400">Car Explorer</span>
                </span>
              </Link>
              <nav className="flex items-center gap-5 text-sm font-medium text-slate-300">
                <Link href="/" className="hover:text-white">
                  Cars &amp; Models
                </Link>
              </nav>
            </div>

            <a
              href={STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-carbon-700 bg-carbon-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-brand-500 hover:text-white"
            >
              Accessories Store
              <ExternalLink className="h-3.5 w-3.5 text-brand-500" />
            </a>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">{children}</main>
      </body>
    </html>
  );
}
