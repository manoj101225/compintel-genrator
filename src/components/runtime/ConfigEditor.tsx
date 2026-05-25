'use client';

import React, { useState, useEffect, useMemo } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { Play, Save, CheckCircle, AlertTriangle, FileJson, Layers, ClipboardList } from 'lucide-react';
import { DynamicForm } from './DynamicForm';
import { DynamicTable } from './DynamicTable';
import { RuntimeErrorBoundary } from './ErrorBoundary';
import { useConfigStore, AppMetadataConfig } from '@/stores/configStore';

const TEMPLATES = {
  students: {
    version: 1,
    entity: 'students',
    title: 'Student Manager',
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'age', label: 'Age', type: 'number' },
      { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
      { name: 'enrolled', label: 'Currently Enrolled', type: 'checkbox' },
      { name: 'birthDate', label: 'Date of Birth', type: 'date' },
      { name: 'biometricData', label: 'Fingerprint Log', type: 'biometric' }, // Unknown type for graceful degradation demo
      { name: 'notes', label: 'Additional Notes', type: 'textarea' },
    ],
  },
  tasks: {
    version: 1,
    entity: 'tasks',
    title: 'Sprint Bug Tracker',
    fields: [
      { name: 'title', label: 'Bug Title', type: 'text', required: true },
      { name: 'description', label: 'Detailed Description', type: 'textarea', required: true },
      { name: 'priority', label: 'Priority Level', type: 'select', options: ['P0 - Blocker', 'P1 - High', 'P2 - Medium', 'P3 - Low'], required: true },
      { name: 'estimate', label: 'Story Points', type: 'number' },
      { name: 'resolved', label: 'Issue Resolved', type: 'checkbox' },
      { name: 'dueDate', label: 'Target Fix Date', type: 'date' },
    ],
  },
  inventory: {
    version: 1,
    entity: 'inventory',
    title: 'Product Stock Log',
    fields: [
      { name: 'sku', label: 'SKU / Barcode', type: 'text', required: true },
      { name: 'name', label: 'Product Name', type: 'text', required: true },
      { name: 'quantity', label: 'Quantity in Stock', type: 'number', required: true },
      { name: 'unitPrice', label: 'Price per Unit ($)', type: 'number', required: true },
      { name: 'category', label: 'Category', type: 'select', options: ['Electronics', 'Clothing', 'Office Supplies', 'Food & Beverages'], required: true },
      { name: 'backordered', label: 'On Backorder', type: 'checkbox' },
    ],
  },
};

export const ConfigEditor: React.FC = () => {
  const [jsonText, setJsonText] = useState<string>('');
  const [parsedConfig, setParsedConfig] = useState<AppMetadataConfig | null>(null);
  const [diagnosticsError, setDiagnosticsError] = useState<string | null>(null);
  const [activePreviewTab, setActivePreviewTab] = useState<'form' | 'table'>('form');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { addConfig } = useConfigStore();

  // Load the standard student manager template by default
  useEffect(() => {
    loadTemplate('students');
  }, []);

  const loadTemplate = (key: keyof typeof TEMPLATES) => {
    const templateStr = JSON.stringify(TEMPLATES[key], null, 2);
    setJsonText(templateStr);
    validateJson(templateStr);
  };

  // Perform real-time parsing and validation checks
  const validateJson = (text: string) => {
    if (!text.trim()) {
      setDiagnosticsError('Configuration editor is empty.');
      setParsedConfig(null);
      return;
    }

    try {
      const parsed = JSON.parse(text);
      
      // Conformance Checks
      if (!parsed.entity || typeof parsed.entity !== 'string') {
        throw new Error("Missing required root string key: 'entity'");
      }
      if (!parsed.title || typeof parsed.title !== 'string') {
        throw new Error("Missing required root string key: 'title'");
      }
      if (!Array.isArray(parsed.fields) || parsed.fields.length === 0) {
        throw new Error("Missing required non-empty root array: 'fields'");
      }

      // Check fields for safety
      parsed.fields.forEach((f: any, idx: number) => {
        if (!f || typeof f !== 'object' || !f.name) {
          throw new Error(`Field at index ${idx} is missing a required 'name' string.`);
        }
      });

      setParsedConfig(parsed);
      setDiagnosticsError(null);
    } catch (e: any) {
      setDiagnosticsError(e.message || 'Invalid JSON syntax.');
      setParsedConfig(null);
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    const text = value || '';
    setJsonText(text);
    validateJson(text);
  };

  const handleSave = async () => {
    if (!parsedConfig) return;

    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      const res = await fetch('/api/configs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsedConfig),
      });

      const data = await res.json();

      if (data.success) {
        setSaveSuccess(true);
        addConfig(data.config);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(data.error || 'Failed to save configuration.');
      }
    } catch (e: any) {
      setSaveError(e.message || 'Network connection failed.');
    } finally {
      setIsSaving(false);
    }
  };

  // Mock table records for quick live previewing inside the editor
  const mockTableRecords = useMemo(() => {
    if (!parsedConfig) return [];

    const mockRow: Record<string, any> = {};
    parsedConfig.fields.forEach((f) => {
      if (f.type === 'number') mockRow[f.name] = 42;
      else if (f.type === 'checkbox') mockRow[f.name] = true;
      else if (f.type === 'select' && f.options) mockRow[f.name] = f.options[0];
      else if (f.type === 'date') mockRow[f.name] = '2026-05-25';
      else mockRow[f.name] = `Sample ${f.label}`;
    });

    return [
      { id: '1', data: mockRow, createdAt: new Date() },
      { id: '2', data: mockRow, createdAt: new Date() },
    ];
  }, [parsedConfig]);

  return (
    <div className="flex flex-col xl:flex-row gap-6 w-full h-[calc(100vh-140px)] min-h-[500px]">
      {/* Editor Panel Left */}
      <div className="flex flex-col flex-1 bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
        {/* Editor Controls Bar */}
        <div className="bg-zinc-950/60 border-b border-zinc-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileJson className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-zinc-300">JSON Config Editor</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500 font-medium">Load Template:</span>
            <button
              onClick={() => loadTemplate('students')}
              className="px-2 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded cursor-pointer transition-colors"
            >
              Students
            </button>
            <button
              onClick={() => loadTemplate('tasks')}
              className="px-2 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded cursor-pointer transition-colors"
            >
              Bug Tracker
            </button>
            <button
              onClick={() => loadTemplate('inventory')}
              className="px-2 py-1 text-[10px] font-semibold text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded cursor-pointer transition-colors"
            >
              Inventory
            </button>
          </div>
        </div>

        {/* Monaco Editor Canvas */}
        <div className="flex-1 w-full bg-zinc-950">
          <MonacoEditor
            height="100%"
            language="json"
            theme="vs-dark"
            value={jsonText}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "Fira Code, Menlo, Monaco, Consolas, Courier New, monospace",
              lineNumbers: 'on',
              wordWrap: 'on',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              tabSize: 2,
              padding: { top: 12, bottom: 12 },
            }}
          />
        </div>

        {/* Diagnostics Console Footer */}
        <div className="bg-zinc-950/80 border-t border-zinc-800/80 p-3.5 flex flex-col gap-2">
          {diagnosticsError ? (
            <div className="flex items-start gap-2.5 text-xs text-red-400 bg-red-950/20 border border-red-900/30 rounded-lg p-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold">Diagnostics Failure</span>
                <span className="text-zinc-400 font-mono leading-relaxed">{diagnosticsError}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-emerald-400">JSON schema verified successfully.</span>
              </div>
            </div>
          )}

          {saveError && (
            <div className="text-xs text-red-400 font-semibold bg-red-950/20 border border-red-900/30 rounded-lg p-2.5">
              {saveError}
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-zinc-900">
            <span className="text-[10px] text-zinc-600">JSON syntax validation is executed in real-time.</span>
            <button
              onClick={handleSave}
              disabled={!parsedConfig || isSaving}
              className="flex items-center gap-1.5 px-4.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-lg outline-none transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Saving...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-300 font-bold">Config Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Generate Application</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Panel Right */}
      <div className="flex flex-col flex-1 bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-xl overflow-hidden shadow-xl">
        {/* Preview Control Headers */}
        <div className="bg-zinc-950/60 border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-zinc-300">Live Generated Runtime Preview</span>
          </div>

          {parsedConfig && (
            <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
              <button
                onClick={() => setActivePreviewTab('form')}
                className={`px-3 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                  activePreviewTab === 'form' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Form View
              </button>
              <button
                onClick={() => setActivePreviewTab('table')}
                className={`px-3 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                  activePreviewTab === 'table' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Table View
              </button>
            </div>
          )}
        </div>

        {/* Live Preview Canvas */}
        <div className="flex-1 overflow-y-auto p-6 bg-zinc-950/20 flex flex-col items-center justify-start">
          {!parsedConfig ? (
            <div className="m-auto flex flex-col items-center justify-center text-center gap-3 max-w-xs">
              <div className="w-12 h-12 rounded-full bg-zinc-950 border border-zinc-850 text-zinc-600 flex items-center justify-center">
                <Play className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-zinc-300">Awaiting Valid Schema</h4>
                <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                  Fix any syntax or diagnostics errors in the editor to sync the dynamic preview instantly.
                </p>
              </div>
            </div>
          ) : (
            <RuntimeErrorBoundary onReset={() => validateJson(jsonText)}>
              {activePreviewTab === 'form' ? (
                <div className="w-full flex justify-center">
                  <DynamicForm
                    config={parsedConfig}
                    onSubmit={(data) => {
                      alert(`[Live Preview Submission Success]\nPayload Data: ${JSON.stringify(data, null, 2)}`);
                    }}
                  />
                </div>
              ) : (
                <div className="w-full">
                  <DynamicTable config={parsedConfig} records={mockTableRecords} />
                </div>
              )}
            </RuntimeErrorBoundary>
          )}
        </div>
      </div>
    </div>
  );
};
