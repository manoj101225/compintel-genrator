'use client';

import React from 'react';
import { WifiOff, RotateCw, Home } from 'lucide-react';

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#090a0f] text-zinc-100 p-6 text-center">
      <div className="flex flex-col items-center max-w-sm gap-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 shadow-2xl backdrop-blur-md">
        {/* Offline Neon Icon */}
        <div className="w-16 h-16 rounded-full bg-red-950/30 text-red-400 border border-red-900/40 flex items-center justify-center shadow-lg shadow-red-500/10">
          <WifiOff className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-zinc-100">You Are Offline</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            We couldn't connect to the server. Please check your network connection and try reloading the page.
          </p>
        </div>

        <div className="flex flex-col w-full gap-2.5 pt-2">
          <button
            onClick={handleRetry}
            className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-semibold text-white bg-indigo-650 hover:bg-indigo-500 rounded-lg outline-none transition-all duration-200 shadow-lg shadow-indigo-600/20"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Try Reconnecting</span>
          </button>
          
          <a
            href="/dashboard"
            className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-semibold text-zinc-400 bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-all duration-200"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Go to Dashboard</span>
          </a>
        </div>
      </div>
      
      <div className="mt-8 text-[10px] text-zinc-600">
        CompIntel Standalone App Runtime • Powered by next-pwa
      </div>
    </div>
  );
}
