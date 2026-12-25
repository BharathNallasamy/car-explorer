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
 * a sticky top navigation bar that fits cleanly on mobile viewports, and consistent
 * responsive side padding.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-dvh flex-col bg-carbon-950 text-slate-100 antialiased`}>
        <header className="sticky top-0 z-40 border-b border-carbon-700/80 bg-carbon-950/90 backdrop-blur">
          <div className="page-container flex items-center justify-between gap-3 py-3 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-4 sm:gap-6">
              <Link
                href="/"
                className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-white sm:text-lg"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <Car className="h-5 w-5" />
                </span>
                <span>
                  Apex<span className="text-brand-500">Gear</span>{' '}
                  <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                    Car Explorer
                  </span>
                </span>
              </Link>
              <nav className="hidden items-center gap-5 text-sm font-medium text-slate-300 sm:flex">
                <Link href="/" className="hover:text-white">
                  Cars &amp; Models
                </Link>
              </nav>
            </div>

            <a
              href={STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-carbon-700 bg-carbon-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-brand-500 hover:text-white sm:px-3.5"
            >
              <span className="sm:hidden">Store</span>
              <span className="hidden sm:inline">Accessories Store</span>
              <ExternalLink className="h-3.5 w-3.5 text-brand-500" />
            </a>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">{children}</main>
      </body>
    </html>
  );
}
