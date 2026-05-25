'use client';

import React from 'react';
import { ConfigEditor } from '@/components/runtime/ConfigEditor';

export default function EditorPage() {
  return (
    <div className="flex flex-col gap-6 w-full h-full p-6 bg-[#090a0f] text-zinc-100">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100">AI Schema Workspace</h1>
        <p className="text-xs text-zinc-400">
          Define entity schemas in metadata JSON to generate dynamic tables, forms, and database schemas in real-time.
        </p>
      </div>
      
      <ConfigEditor />
    </div>
  );
}
