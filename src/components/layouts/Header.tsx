'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Terminal, Shield, Languages, LayoutDashboard, Code2 } from 'lucide-react';
import { UserButton, SignInButton } from '@clerk/nextjs';
import { useLocaleStore } from '@/stores/localeStore';
import { useAppAuth } from '@/hooks/useAppAuth';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLocaleStore();
  const { isLoaded, isSignedIn } = useAppAuth();

  const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
  const hasClerkKeys = 
    !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
    !!process.env.CLERK_SECRET_KEY;

  const isAuthBypassed = isBypassEnabled || !hasClerkKeys;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090a0f]/85 backdrop-blur-md border-b border-zinc-800/80 px-6 py-3.5 flex items-center justify-between">
      {/* Brand Logo */}
      <Link href="/dashboard" className="flex items-center gap-2.5 group">
        <div className="w-9 h-9 rounded-xl bg-indigo-650 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-all duration-300">
          <Terminal className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-zinc-100 group-hover:text-indigo-400 transition-colors">
            CompIntel
          </span>
          <span className="text-[9px] text-zinc-500 font-mono leading-none tracking-wider">
            AI APP GENERATOR
          </span>
        </div>
      </Link>

      {/* Nav Menu */}
      <nav className="hidden md:flex items-center gap-1.5">
        <Link
          href="/dashboard"
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
            pathname === '/dashboard'
              ? 'bg-zinc-850 text-indigo-400 border border-zinc-800'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 border border-transparent'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>{t('nav', 'dashboard')}</span>
        </Link>
        
        <Link
          href="/dashboard/editor"
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
            pathname === '/dashboard/editor'
              ? 'bg-zinc-850 text-indigo-400 border border-zinc-800'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 border border-transparent'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{t('nav', 'editor')}</span>
        </Link>
      </nav>

      {/* Action panel right */}
      <div className="flex items-center gap-4.5">
        {/* Language Switcher */}
        <button
          onClick={toggleLocale}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-200 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 px-3 py-1.5 rounded-lg outline-none cursor-pointer transition-all duration-200"
        >
          <Languages className="w-3.5 h-3.5 text-indigo-400" />
          <span>{locale === 'en' ? 'हिन्दी' : 'English'}</span>
        </button>

        {/* Dynamic Auth Profile button controls */}
        {isAuthBypassed ? (
          // Developer Auth Bypass Indicator Badge
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1.5 bg-yellow-950/20 border border-yellow-900/30 rounded-lg py-1 px-2.5">
              <Shield className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
              <span className="text-[10px] font-bold text-yellow-400 tracking-wide uppercase">
                Dev Bypass Mode
              </span>
            </div>
            <div className="flex items-center gap-2.5 bg-zinc-900/50 border border-zinc-800/80 rounded-full pl-3 pr-1.5 py-1 text-xs">
              <span className="text-zinc-400 font-semibold truncate max-w-[85px] md:max-w-none">
                dev_user_123
              </span>
              <div className="w-6.5 h-6.5 rounded-full bg-indigo-950 border border-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-300">
                D
              </div>
            </div>
          </div>
        ) : (
          // Clerk Live Authentication Controls
          <div className="flex items-center">
            {!isLoaded ? (
              <div className="w-7.5 h-7.5 rounded-full bg-zinc-900/50 animate-pulse border border-zinc-850" />
            ) : isSignedIn ? (
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: 'w-7.5 h-7.5 border border-zinc-800',
                  },
                }}
              />
            ) : (
              <SignInButton mode="modal">
                <button className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-650 hover:bg-indigo-500 rounded-lg transition-all duration-200 shadow-md shadow-indigo-600/20 cursor-pointer">
                  {t('nav', 'signIn')}
                </button>
              </SignInButton>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
