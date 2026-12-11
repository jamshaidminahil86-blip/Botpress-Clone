import React from 'react';
import { Link } from 'react-router-dom';
import { BotpressLogo } from './BotpressLogo';

/**
 * Matches https://sso.botpress.cloud/ dark authentication shell:
 * pure black #000000 canvas, top-left white Botpress logo, centered max-w-sm auth column.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full bg-black text-white flex flex-col relative selection:bg-[#4588d4]/30 selection:text-white">
      <div className="p-6 sm:px-8 flex items-center justify-between">
        <Link to="/" aria-label="Botpress home" className="inline-block">
          <BotpressLogo theme="dark" height={24} />
        </Link>
        <Link
          to="/contact"
          className="text-xs text-neutral-400 hover:text-white transition-colors"
        >
          Need help?
        </Link>
      </div>

      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-sm flex flex-col gap-4">
          <header className="flex flex-col items-center gap-2 py-2 text-center">
            <h1 className="text-[28px] sm:text-3xl leading-9 font-semibold tracking-tight text-white">
              {title}
            </h1>
            <p className="text-xs leading-4 text-neutral-400">{subtitle}</p>
          </header>

          {children}
        </div>
      </main>

      <footer className="py-5 px-6 text-center text-[11px] text-neutral-500">
        Botpress Cloud · Protected by SOC 2 Type II &amp; encrypted authentication
      </footer>
    </div>
  );
}
