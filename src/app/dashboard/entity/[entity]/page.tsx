'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Database, Upload, AlertCircle, CheckCircle, ChevronLeft, Plus } from 'lucide-react';
import { DynamicForm } from '@/components/runtime/DynamicForm';
import { DynamicTable } from '@/components/runtime/DynamicTable';
import { CsvImporter } from '@/components/runtime/CsvImporter';
import { RuntimeErrorBoundary } from '@/components/runtime/ErrorBoundary';
import { useConfigStore, AppConfigRecord } from '@/stores/configStore';
import { useLocaleStore } from '@/stores/localeStore';

export default function EntityPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const entity = String(params.entity || '').toLowerCase();
  
  const { configs } = useConfigStore();
  const { t } = useLocaleStore();

  const [activeTab, setActiveTab] = useState<'table' | 'form' | 'csv'>('table');
  const [editingRecord, setEditingRecord] = useState<{ id: string; data: Record<string, any> } | null>(null);
  
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Clear messages on tab transitions
  useEffect(() => {
    setSuccessMessage(null);
    setErrorMessage(null);
  }, [activeTab]);

  // 1. Resolve Active App Configuration from global Zustand configs list
  const activeAppConfig = useMemo(() => {
    return configs.find((c) => c.entity === entity) || null;
  }, [configs, entity]);

  // 2. React Query: Fetch dynamic records for the active entity
  const { data: recordsData, isLoading: isRecordsLoading, error: recordsError } = useQuery({
    queryKey: ['entityRecords', entity],
    queryFn: async () => {
      const res = await fetch(`/api/runtime/${entity}`);
      if (!res.ok) throw new Error('Failed to fetch records');
      const payload = await res.json();
      return payload.records as Array<{ id: string; data: Record<string, any>; createdAt: string }>;
    },
    enabled: !!entity,
  });

  // 3. Mutation: Add new dynamic record
  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/runtime/${entity}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create record');
      }
      return data;
    },
    onSuccess: () => {
      setSuccessMessage('Entry inserted and validated successfully in database!');
      queryClient.invalidateQueries({ queryKey: ['entityRecords', entity] });
      setActiveTab('table');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Operation failed.');
    },
  });

  // 4. Mutation: Update dynamic record
  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/runtime/${entity}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingRecord?.id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update record');
      }
      return data;
    },
    onSuccess: () => {
      setSuccessMessage('Record updated successfully!');
      setEditingRecord(null);
      queryClient.invalidateQueries({ queryKey: ['entityRecords', entity] });
      setActiveTab('table');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Operation failed.');
    },
  });

  // 5. Mutation: Delete dynamic record
  const deleteMutation = useMutation({
    mutationFn: async (recordId: string) => {
      const res = await fetch(`/api/runtime/${entity}?id=${recordId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete record');
      return res.json();
    },
    onSuccess: () => {
      setSuccessMessage('Record removed successfully from the database.');
      queryClient.invalidateQueries({ queryKey: ['entityRecords', entity] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Delete operation failed.');
    },
  });

  // 6. Mutation: Bulk CSV Importing loops
  const csvImportMutation = useMutation({
    mutationFn: async (rows: any[]) => {
      let successCount = 0;
      let failCount = 0;

      for (const row of rows) {
        try {
          const res = await fetch(`/api/runtime/${entity}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(row),
          });
          if (res.ok) successCount++;
          else failCount++;
        } catch (_) {
          failCount++;
        }
      }

      return { successCount, failCount };
    },
    onSuccess: (result) => {
      setSuccessMessage(
        `CSV Ingestion Complete: Imported ${result.successCount} valid rows directly into DB. ${result.failCount} failed.`
      );
      queryClient.invalidateQueries({ queryKey: ['entityRecords', entity] });
      setActiveTab('table');
      setTimeout(() => setSuccessMessage(null), 5000);
    },
    onError: () => {
      setErrorMessage('CSV bulk import failed.');
    },
  });

  const handleFormSubmit = (formData: any) => {
    if (editingRecord) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEditRow = (record: { id: string; data: Record<string, any> }) => {
    setEditingRecord(record);
    setActiveTab('form');
  };

  const handleDeleteRow = (recordId: string) => {
    if (confirm('Are you sure you want to permanently delete this row entry?')) {
      deleteMutation.mutate(recordId);
    }
  };

  // Graceful configuration missing fallback
  if (!activeAppConfig) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center h-[calc(100vh-100px)] gap-4">
        <div className="w-12 h-12 rounded-full bg-zinc-950 flex items-center justify-center border border-zinc-850 text-zinc-650">
          <AlertCircle className="w-6 h-6 text-zinc-500 animate-pulse" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="text-sm font-semibold text-zinc-300">Workspace Tool Not Found</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            The configuration for entity <code className="text-zinc-400 font-mono">'{entity}'</code> does not exist under your active account.
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="mt-2 flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-200 border border-zinc-800 rounded-lg hover:bg-zinc-900 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Return to Dashboard
        </button>
      </div>
    );
  }

  const config = activeAppConfig.config;

  return (
    <div className="p-6 md:p-8 space-y-6 bg-[#090a0f] text-zinc-100 min-h-full">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono block">
            Generated App Instance
          </span>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 mt-1 flex items-center gap-2.5">
            <FileText className="w-5.5 h-5.5 text-indigo-400" />
            <span>{config.title}</span>
          </h1>
        </div>

        {/* Tab switcher buttons */}
        <div className="flex bg-zinc-950 border border-zinc-850 p-0.5 rounded-lg w-fit">
          <button
            onClick={() => {
              setEditingRecord(null);
              setActiveTab('table');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'table' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Explorer Grid</span>
          </button>
          
          <button
            onClick={() => setActiveTab('form')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'form' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingRecord ? 'Edit Entry' : 'Add Entry'}</span>
          </button>

          <button
            onClick={() => {
              setEditingRecord(null);
              setActiveTab('csv');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'csv' ? 'bg-indigo-650 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV Import</span>
          </button>
        </div>
      </div>

      {/* Notification Toast Banners */}
      {successMessage && (
        <div className="flex items-center gap-2.5 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3 shadow-md">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2.5 text-xs text-red-400 bg-red-950/20 border border-red-900/30 rounded-xl p-3 shadow-md">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Workspace Active Canvas wrapped in error boundaries */}
      <RuntimeErrorBoundary onReset={() => queryClient.invalidateQueries({ queryKey: ['entityRecords', entity] })}>
        {activeTab === 'table' && (
          <DynamicTable
            config={config}
            records={recordsData || []}
            onEdit={handleEditRow}
            onDelete={handleDeleteRow}
            isLoading={isRecordsLoading}
          />
        )}

        {activeTab === 'form' && (
          <div className="w-full flex justify-center">
            <DynamicForm
              config={config}
              onSubmit={handleFormSubmit}
              initialData={editingRecord ? editingRecord.data : {}}
              isLoading={createMutation.isPending || updateMutation.isPending}
              onCancel={() => {
                setEditingRecord(null);
                setActiveTab('table');
              }}
            />
          </div>
        )}

        {activeTab === 'csv' && (
          <div className="w-full flex justify-center">
            <CsvImporter
              config={config}
              onImportComplete={(rows) => csvImportMutation.mutate(rows)}
              isSubmitting={csvImportMutation.isPending}
            />
          </div>
        )}
      </RuntimeErrorBoundary>
    </div>
  );
}
