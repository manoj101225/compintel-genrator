'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ChevronRight, Terminal, Trash2, Home, Settings2, FileText, AlertCircle } from 'lucide-react';
import { Header } from '@/components/layouts/Header';
import { useConfigStore, AppConfigRecord } from '@/stores/configStore';
import { useLocaleStore } from '@/stores/localeStore';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { configs, setConfigs, removeConfig } = useConfigStore();
  const { t } = useLocaleStore();

  // 1. React Query: Fetch saved metadata configurations
  const { data, isLoading, error } = useQuery({
    queryKey: ['appConfigs'],
    queryFn: async () => {
      const res = await fetch('/api/configs');
      if (!res.ok) throw new Error('Failed to load configurations');
      const payload = await res.json();
      return payload.configs as AppConfigRecord[];
    },
    retry: 1,
  });

  // Sync React Query updates into our Zustand global state store
  useEffect(() => {
    if (data) {
      setConfigs(data);
    }
  }, [data, setConfigs]);

  // 2. Mutation: Cascade Purge Entity Configuration and associated records
  const deleteMutation = useMutation({
    mutationFn: async (entityName: string) => {
      const res = await fetch(`/api/configs?entity=${entityName}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Purge operation failed');
      return res.json();
    },
    onSuccess: (_, entityName) => {
      // Remove from store
      removeConfig(entityName);
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['appConfigs'] });
      // Redirect if we deleted the currently active route
      if (pathname.includes(`/dashboard/entity/${entityName}`)) {
        router.push('/dashboard');
      }
    },
  });

  const handleDeleteEntity = (e: React.MouseEvent, entityName: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm(`⚠️ WARNING: Are you sure you want to delete '${entityName}'?\nThis will permanently purge this schema configuration AND all associated record rows inside the database!`)) {
      deleteMutation.mutate(entityName);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#090a0f] text-zinc-100">
      <Header />

      <div className="flex-1 flex flex-col md:flex-row w-full max-w-[1600px] mx-auto">
        {/* Navigation Sidebar Panel Left */}
        <aside className="w-full md:w-64 shrink-0 bg-zinc-950/20 md:border-r border-zinc-800/80 p-5 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">
              Workspace Dashboard
            </span>
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border transition-all duration-150 ${
                pathname === '/dashboard'
                  ? 'bg-indigo-650/15 border-indigo-900/30 text-indigo-400 font-bold'
                  : 'bg-zinc-900/30 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t('nav', 'dashboard')} Overview</span>
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-zinc-850 pb-1.5 px-0.5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">
                {t('dashboard', 'activeTools')}
              </span>
              <Link
                href="/dashboard/editor"
                title="Create New Tool"
                className="p-1 hover:bg-zinc-900 hover:text-indigo-400 border border-zinc-850 hover:border-zinc-800 rounded transition-all"
              >
                <Plus className="w-3 h-3" />
              </Link>
            </div>

            {/* Config list links */}
            <div className="flex flex-col gap-1 max-h-[300px] md:max-h-none overflow-y-auto pr-1">
              {isLoading ? (
                // Sidebar Skeleton loaders
                Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={`side-skel-${idx}`}
                    className="h-8 bg-zinc-900/50 animate-pulse rounded-lg border border-zinc-850/40 w-full"
                  />
                ))
              ) : error ? (
                <div className="flex items-center gap-1.5 p-2 bg-red-950/20 border border-red-900/20 text-red-400 rounded-lg text-[10px]">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Failed to load tools.</span>
                </div>
              ) : configs.length === 0 ? (
                <span className="text-[10px] text-zinc-600 italic px-2 py-3">
                  No active tools. Generate one in the editor!
                </span>
              ) : (
                configs.map((cfg) => {
                  const targetPath = `/dashboard/entity/${cfg.entity}`;
                  const isActive = pathname === targetPath;

                  return (
                    <Link
                      key={cfg.id}
                      href={targetPath}
                      className={`flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg border transition-all duration-150 group/link ${
                        isActive
                          ? 'bg-indigo-650/15 border-indigo-900/30 text-indigo-400 font-bold'
                          : 'bg-zinc-900/20 border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0 text-zinc-500 group-hover/link:text-indigo-400" />
                        <span className="truncate">{cfg.title}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {/* Purge schema button */}
                        <button
                          onClick={(e) => handleDeleteEntity(e, cfg.entity)}
                          title="Purge Schema"
                          className="p-1 text-zinc-600 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 rounded transition-all opacity-0 group-hover/link:opacity-100 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        <ChevronRight className="w-3 h-3 text-zinc-600 group-hover/link:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick config settings banner */}
          <div className="mt-auto hidden md:flex flex-col bg-zinc-950/60 border border-zinc-850 p-3 rounded-xl gap-2 text-[10px] text-zinc-500 leading-normal">
            <div className="flex items-center gap-1 font-semibold text-zinc-400">
              <Settings2 className="w-3 h-3 text-indigo-400" />
              <span>Config Control Panel</span>
            </div>
            <span>Customize entities by pasting JSON configurations in the Config Editor at any time.</span>
          </div>
        </aside>

        {/* Content Workspace Right */}
        <main className="flex-1 min-w-0 bg-[#090a0f]">{children}</main>
      </div>
    </div>
  );
}
