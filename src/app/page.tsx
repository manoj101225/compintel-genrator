'use client';

import React from 'react';
import Link from 'next/link';
import { Terminal, Shield, Sparkles, Layers, FileCode, CheckCircle, Database, ArrowRight } from 'lucide-react';
import { useAppAuth } from '@/hooks/useAppAuth';
import { SignInButton } from '@clerk/nextjs';

export default function LandingPage() {
  const { isLoaded, isSignedIn } = useAppAuth();
  
  const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
  const hasClerkKeys = 
    !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
    !!process.env.CLERK_SECRET_KEY;

  const isAuthBypassed = isBypassEnabled || !hasClerkKeys;

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col items-center justify-between relative overflow-hidden">
      {/* Background Neon Glowing Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[150px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/5 blur-[120px]" />

      {/* Header bar */}
      <header className="w-full max-w-[1200px] px-6 py-5 flex items-center justify-between z-10 border-b border-zinc-900/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-650 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
            <Terminal className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-zinc-100">CompIntel</span>
            <span className="text-[9px] text-zinc-500 font-mono tracking-wider">AI APP GENERATOR</span>
          </div>
        </div>

        {/* Dynamic header auth button */}
        {isAuthBypassed ? (
          <Link
            href="/dashboard"
            className="px-4 py-1.5 text-xs font-semibold text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-all"
          >
            Launch Console
          </Link>
        ) : (
          <div className="flex items-center">
            {!isLoaded ? (
              <div className="w-16 h-7 rounded-lg bg-zinc-900/50 animate-pulse border border-zinc-850" />
            ) : isSignedIn ? (
              <Link
                href="/dashboard"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <SignInButton mode="modal">
                <button className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-650 hover:bg-indigo-500 rounded-lg transition-all shadow-md shadow-indigo-600/20 cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
            )}
          </div>
        )}
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-[1200px] px-6 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-6 z-10 py-12 lg:py-0">
        {/* Hero details Left */}
        <div className="flex-1 space-y-6 text-left max-w-xl lg:max-w-none">
          <div className="inline-flex items-center gap-1.5 bg-indigo-950/20 border border-indigo-900/30 rounded-full py-1 px-3 text-[10px] font-bold text-indigo-400 uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Resilient Metadata app runtime</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-100 leading-[1.15]">
            Generate Full-Stack Apps from{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-indigo-500 to-indigo-300 bg-clip-text text-transparent">
              JSON Configurations
            </span>
          </h1>

          <p className="text-sm text-zinc-400 leading-relaxed font-medium">
            Define entities in metadata JSON to instantly generate schema-safe databases, forms, sorting search grids, and robust CRUD APIs. Complete offline PWA and bilingual controls. Inspired by Base44.
          </p>

          {/* Call to action triggers */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4.5 pt-2">
            {isAuthBypassed ? (
              // Bypassed Workspace Launcher
              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold text-white bg-indigo-650 hover:bg-indigo-600 rounded-xl outline-none transition-all duration-200 shadow-xl shadow-indigo-600/35 animate-bounce-short cursor-pointer"
              >
                <span>Launch Console (Dev Bypass)</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping animate-pulse" />
              </Link>
            ) : (
              // Live Auth Workspace Launchers
              <div className="flex items-center">
                {!isLoaded ? (
                  <div className="w-48 h-11 rounded-xl bg-zinc-900/50 animate-pulse border border-zinc-850" />
                ) : isSignedIn ? (
                  <Link
                    href="/dashboard"
                    className="flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl outline-none transition-all duration-200 shadow-xl shadow-indigo-600/35 cursor-pointer"
                  >
                    Enter Dashboard Workspace
                  </Link>
                ) : (
                  <SignInButton mode="modal">
                    <button className="flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold text-white bg-indigo-650 hover:bg-indigo-500 rounded-xl outline-none transition-all duration-200 shadow-xl shadow-indigo-600/35 cursor-pointer">
                      Get Started Free
                    </button>
                  </SignInButton>
                )}
              </div>
            )}
            
            <Link
              href="/dashboard/editor"
              className="flex items-center justify-center gap-1.5 px-5.5 py-3 text-xs font-semibold text-zinc-400 bg-zinc-950/40 border border-zinc-850 hover:border-zinc-800 hover:text-zinc-200 rounded-xl transition-all duration-200"
            >
              <FileCode className="w-4.5 h-4.5 text-indigo-400" />
              <span>Review Code Editor</span>
            </Link>
          </div>

          {/* Trust points */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-zinc-900/60 pt-6 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Prisma 7 & SQLite/Postgres</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Monaco Live JSON Validations</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>PWA Offline Install Support</span>
            </span>
          </div>
        </div>

        {/* Feature Highlights Grid Right */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
          {/* Card 1 */}
          <div className="bg-zinc-900/25 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
              <FileCode className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-zinc-200">Monaco Config Editor</h3>
            <p className="text-[10px] text-zinc-500 leading-normal">
              Fully integrated Monaco Editor with live diagnostics parsing JSON configurations in real-time.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-zinc-900/25 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-zinc-200">Dynamic Renderers</h3>
            <p className="text-[10px] text-zinc-500 leading-normal">
              Dynamically generates validated forms and sortable/paginated tables directly from JSON configurations.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-zinc-900/25 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
              <Database className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-zinc-200">Schema-Safe Databases</h3>
            <p className="text-[10px] text-zinc-500 leading-normal">
              PostgreSQL JSONB schema models scoped by User IDs, eliminating dangerous dynamic DDL SQL migrations.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-zinc-900/25 border border-zinc-850 p-5 rounded-2xl flex flex-col gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-zinc-200">Bypass Authentication</h3>
            <p className="text-[10px] text-zinc-500 leading-normal">
              Clerk Auth middleware with conditional bypass switches, making local testing completely painless.
            </p>
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="w-full text-center py-6 text-[10px] text-zinc-650 z-10 border-t border-zinc-900/40 mt-12 lg:mt-0">
        CompIntel AI APP Generator Platform • Production MVP Built with Next.js App Router
      </footer>
    </div>
  );
}
