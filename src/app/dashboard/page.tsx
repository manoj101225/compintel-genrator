'use client';

import React from 'react';
import Link from 'next/link';
import { useConfigStore } from '@/stores/configStore';
import { useLocaleStore } from '@/stores/localeStore';
import { LayoutDashboard, Code, Shield, HelpCircle, ArrowRight, Play, Database, FileText, ChevronRight } from 'lucide-react';

export default function DashboardPage() {
  const { configs } = useConfigStore();
  const { t } = useLocaleStore();

  const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
  const hasClerkKeys = 
    !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
    !!process.env.CLERK_SECRET_KEY;
  const isAuthBypassed = isBypassEnabled || !hasClerkKeys;
  const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
  const isPostgres = dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://');

  return (
    <div className="p-6 md:p-8 space-y-8 bg-[#090a0f] text-zinc-100 min-h-full">
      {/* Welcome Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-indigo-400" />
            <span>{t('dashboard', 'title')}</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">{t('dashboard', 'subtitle')}</p>
        </div>
        <Link
          href="/dashboard/editor"
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-650 hover:bg-indigo-500 rounded-lg outline-none transition-all duration-150 shadow-lg shadow-indigo-600/20 w-fit"
        >
          <Code className="w-3.5 h-3.5" />
          <span>{t('dashboard', 'editorBtn')}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* System Metrics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Active Configurations */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-5 flex items-center justify-between shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono block">Dynamic Tools Generated</span>
            <span className="text-2xl font-bold text-zinc-100">{configs.length}</span>
            <span className="text-[10px] text-zinc-500 block">Idempotent AppConfigs</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-950/40 text-indigo-400 border border-indigo-900/40 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        {/* Database Mode */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-5 flex items-center justify-between shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono block">Active Connection Provider</span>
            <span className="text-sm font-bold text-zinc-100 flex items-center gap-1.5 mt-1.5">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>{isPostgres ? 'PostgreSQL (Neon)' : 'SQLite (Local dev.db)'}</span>
            </span>
            <span className="text-[10px] text-zinc-500 block mt-1">Prisma 7 Driver Adapter Connected</span>
          </div>
        </div>

        {/* Authentication Bypass state */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-5 flex items-center justify-between shadow-md sm:col-span-2 lg:col-span-1">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono block">Clerk Authentication Protection</span>
            <span className={`text-sm font-bold flex items-center gap-1.5 mt-1.5 ${isAuthBypassed ? 'text-yellow-400' : 'text-emerald-400'}`}>
              <Shield className="w-4 h-4" />
              <span>{isAuthBypassed ? 'Developer Bypass Active' : 'Enforced (Clerk Live)'}</span>
            </span>
            <span className="text-[10px] text-zinc-500 block mt-1">
              {isAuthBypassed ? 'Bypassing redirects for fast evaluation' : 'Protected by middleware boundaries'}
            </span>
          </div>
        </div>
      </div>

      {/* Main workspace help info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        <div className="bg-zinc-900/25 border border-zinc-850 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-200 border-b border-zinc-850 pb-2">
            <HelpCircle className="w-4.5 h-4.5 text-indigo-400" />
            <span>How to Generate Applications</span>
          </div>
          <div className="space-y-3.5 text-xs text-zinc-400 leading-relaxed">
            <p>
              CompIntel uses **JSON metadata schema configurations** to programmatically generate full-stack environments. No dynamic DDL SQL migrations or code rewrites occur.
            </p>
            <ol className="list-decimal pl-4.5 space-y-2 text-zinc-500">
              <li>
                Navigate to the <Link href="/dashboard/editor" className="text-indigo-400 hover:text-indigo-300 font-semibold">Schema Editor</Link>.
              </li>
              <li>
                Create or modify the JSON schema (specifying version, entity identifier, display titles, and field attributes like `text`, `number`, `select`, `date`, or `checkbox`).
              </li>
              <li>
                Click <strong className="text-zinc-400">Generate Application</strong> to upsert the configuration in the database.
              </li>
              <li>
                The tool instantly mounts under the active tools list in your sidebar navigation, complete with fully functional CRUD APIs, forms, search grids, and CSV bulk importer!
              </li>
            </ol>
          </div>
        </div>

        {/* Templates Panel right */}
        <div className="bg-zinc-900/25 border border-zinc-850 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-200 border-b border-zinc-850 pb-2">
            <Play className="w-4.5 h-4.5 text-indigo-400" />
            <span>Quick Start Seed Templates</span>
          </div>
          <div className="space-y-4">
            <p className="text-xs text-zinc-400 leading-normal">
              The database has been pre-seeded with a comprehensive **Student Manager** application template. You can click on the sidebar link or click the action card below to load the live generated workspace.
            </p>
            
            <Link
              href="/dashboard/entity/students"
              className="flex items-center justify-between p-4 bg-zinc-950/40 border border-zinc-850 hover:border-indigo-900/50 hover:bg-zinc-950/65 rounded-xl group transition-all duration-200 shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-zinc-200 group-hover:text-indigo-400 transition-colors">
                    Load Student Manager
                  </h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Seeded with 3 records (Aarav, Priya, Sam)</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:translate-x-1 group-hover:text-zinc-400 transition-all" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
