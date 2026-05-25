'use client';

import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { Upload, CheckCircle2, AlertTriangle, RefreshCw, Database } from 'lucide-react';
import { compileZodSchema } from '@/lib/runtime/validation';

interface CsvImporterProps {
  config: {
    entity: string;
    title: string;
    fields: Array<{
      name: string;
      label: string;
      type: string;
      required?: boolean;
      options?: string[];
    }>;
  };
  onImportComplete: (validRows: any[]) => void | Promise<void>;
  isSubmitting?: boolean;
}

interface ValidationError {
  rowNumber: number;
  rowValue: Record<string, any>;
  errors: Array<{ field: string; message: string }>;
}

export const CsvImporter: React.FC<CsvImporterProps> = ({
  config,
  onImportComplete,
  isSubmitting = false,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [validRows, setValidRows] = useState<any[]>([]);
  const [invalidRows, setInvalidRows] = useState<ValidationError[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  // Coerce parsed CSV string values into correct types before Zod validation
  const coerceValues = (row: Record<string, string>) => {
    const coerced: Record<string, any> = {};

    config.fields.forEach((field) => {
      const rawVal = row[field.name];

      // Handle missing / empty values
      if (rawVal === undefined || rawVal === null || rawVal.trim() === '') {
        coerced[field.name] = undefined;
        return;
      }

      const val = rawVal.trim();

      if (field.type === 'number') {
        const num = Number(val);
        coerced[field.name] = isNaN(num) ? val : num;
      } else if (field.type === 'checkbox') {
        const lowerVal = val.toLowerCase();
        coerced[field.name] = lowerVal === 'true' || lowerVal === 'yes' || lowerVal === '1';
      } else {
        coerced[field.name] = val;
      }
    });

    return coerced;
  };

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    setIsParsing(true);
    setValidRows([]);
    setInvalidRows([]);

    // Get the dynamically compiled schema
    const schema = compileZodSchema(config.fields);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (results) => {
        const rows = results.data as Array<Record<string, string>>;
        const valid: any[] = [];
        const invalid: ValidationError[] = [];

        rows.forEach((row, index) => {
          const rowNumber = index + 2; // header is row 1
          const coercedRow = coerceValues(row);

          const result = schema.safeParse(coercedRow);

          if (result.success) {
            valid.push(result.data);
          } else {
            const errors = result.error.issues.map((err: any) => ({
              field: String(err.path[0] || 'Unknown'),
              message: err.message,
            }));
            invalid.push({
              rowNumber,
              rowValue: row,
              errors,
            });
          }
        });

        setValidRows(valid);
        setInvalidRows(invalid);
        setIsParsing(false);
      },
      error: (err) => {
        console.error('CSV Parsing Error:', err);
        setIsParsing(false);
      },
    });
  };

  const handleReset = () => {
    setFile(null);
    setValidRows([]);
    setInvalidRows([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (validRows.length > 0) {
      onImportComplete(validRows);
    }
  };

  return (
    <div className="w-full bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-xl p-6 shadow-xl space-y-6 max-w-2xl">
      <div className="border-b border-zinc-800 pb-3">
        <h3 className="text-lg font-semibold text-zinc-100">CSV Bulk Importer</h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Select or drop a CSV file configured matching the <code className="text-zinc-400 font-mono">{config.entity}</code> schema structure.
        </p>
      </div>

      {!file ? (
        // File Drop Area
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center border border-dashed border-zinc-800 hover:border-indigo-500 bg-zinc-950/20 hover:bg-zinc-950/40 rounded-xl p-10 cursor-pointer transition-all duration-300 group"
        >
          <input
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-zinc-950 flex items-center justify-center border border-zinc-850 group-hover:border-indigo-900/40 group-hover:text-indigo-400 text-zinc-500 mb-4 transition-all duration-300">
            <Upload className="w-5 h-5" />
          </div>
          <span className="text-sm font-semibold text-zinc-300">Upload CSV File</span>
          <span className="text-xs text-zinc-500 mt-1">Drag and drop file here, or click to browse</span>
        </div>
      ) : (
        // Preview Dashboard
        <div className="space-y-5">
          {/* File Header */}
          <div className="flex items-center justify-between bg-zinc-950/60 border border-zinc-800/80 rounded-lg py-2 px-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-xs font-semibold text-zinc-300 truncate max-w-[250px]">{file.name}</span>
              <span className="text-[10px] text-zinc-500">({(file.size / 1024).toFixed(1)} KB)</span>
            </div>
            <button
              onClick={handleReset}
              disabled={isSubmitting}
              className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Change File
            </button>
          </div>

          {isParsing ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <svg className="animate-spin h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-xs text-zinc-400">Parsing and validating CSV entries...</span>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary Stats cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-900/30 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-emerald-500 block">Valid Rows</span>
                    <span className="text-lg font-bold text-zinc-100">{validRows.length}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-red-950/20 border border-red-900/30 rounded-xl p-4">
                  <div className="w-8 h-8 rounded-full bg-red-900/30 text-red-400 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-red-500 block">Rejected Rows</span>
                    <span className="text-lg font-bold text-zinc-100">{invalidRows.length}</span>
                  </div>
                </div>
              </div>

              {/* Row-Level Errors Report */}
              {invalidRows.length > 0 && (
                <div className="border border-zinc-800/80 bg-zinc-950/40 rounded-xl overflow-hidden">
                  <div className="bg-zinc-950/80 border-b border-zinc-800/80 px-4 py-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-red-400">Row-Level Validation Diagnostics</span>
                    <span className="text-[10px] text-zinc-500">{invalidRows.length} failures logged</span>
                  </div>
                  <div className="max-h-[180px] overflow-y-auto divide-y divide-zinc-850 p-2 space-y-1">
                    {invalidRows.map((err) => (
                      <div key={`err-${err.rowNumber}`} className="p-2 text-xs flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-red-400">Row {err.rowNumber}</span>
                          <span className="text-zinc-500 font-mono italic max-w-[200px] truncate">
                            {JSON.stringify(err.rowValue)}
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {err.errors.map((error, eIdx) => (
                            <span key={`err-sub-${err.rowNumber}-${eIdx}`} className="text-zinc-400">
                              • Field <code className="text-indigo-400">{error.field}</code>: {error.message}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Confirm Actions bar */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <span className="text-[11px] text-zinc-500">
                  {validRows.length > 0
                    ? `Ready to insert ${validRows.length} clean rows. Inconsistent rows will be ignored.`
                    : 'No valid rows found in uploaded CSV.'}
                </span>

                <div className="flex gap-3">
                  <button
                    onClick={handleReset}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:bg-zinc-800 rounded-lg outline-none transition-all duration-200"
                  >
                    Reset
                  </button>
                  <button
                    onClick={handleConfirmImport}
                    disabled={validRows.length === 0 || isSubmitting}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-lg outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        <span>Inserting Records...</span>
                      </>
                    ) : (
                      <>
                        <Database className="w-3.5 h-3.5" />
                        <span>Confirm and Import {validRows.length} Rows</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
