'use client';

import React, { useState, useMemo } from 'react';
import { Edit2, Trash2, ChevronUp, ChevronDown, ChevronsUpDown, AlertCircle } from 'lucide-react';

interface DynamicTableProps {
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
  records: Array<{
    id: string;
    data: Record<string, any>;
    createdAt: string | Date;
  }>;
  onEdit?: (record: { id: string; data: Record<string, any> }) => void;
  onDelete?: (id: string) => void | Promise<void>;
  isLoading?: boolean;
}

export const DynamicTable: React.FC<DynamicTableProps> = ({
  config,
  records = [],
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Handle column header clicks for sorting toggles
  const handleSort = (fieldName: string) => {
    if (sortField === fieldName) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField(null); // Reset sorting
      }
    } else {
      setSortField(fieldName);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset page on sort
  };

  // Perform dynamic client-side sorting
  const sortedRecords = useMemo(() => {
    if (!sortField) return records;

    return [...records].sort((a, b) => {
      const aVal = a.data[sortField];
      const bVal = b.data[sortField];

      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();

      if (aStr < bStr) return sortDirection === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [records, sortField, sortDirection]);

  // Perform client-side pagination
  const totalPages = Math.ceil(sortedRecords.length / pageSize);
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  // Format dynamic field values based on their metadata type
  const formatCellValue = (value: any, type: string) => {
    if (value === undefined || value === null || value === '') {
      return <span className="text-zinc-600">—</span>;
    }

    if (type === 'checkbox') {
      const isChecked = !!value;
      return (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
            isChecked ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' : 'bg-zinc-800 text-zinc-400 border border-zinc-700/30'
          }`}
        >
          {isChecked ? 'Yes' : 'No'}
        </span>
      );
    }

    if (type === 'date') {
      try {
        const d = new Date(value);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        }
      } catch (_) {}
    }

    return <span className="text-zinc-300 truncate max-w-[200px] inline-block">{String(value)}</span>;
  };

  // Render Table Header sort indicators
  const renderSortIcon = (fieldName: string) => {
    if (sortField !== fieldName) {
      return <ChevronsUpDown className="w-3.5 h-3.5 text-zinc-500 opacity-60 group-hover:opacity-100 transition-opacity" />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />
    );
  };

  return (
    <div className="w-full bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-xl shadow-xl overflow-hidden flex flex-col">
      {/* Table Title Bar */}
      <div className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-zinc-100">{config.title} Database</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Displaying {records.length} records in total. Click headers to sort.
          </p>
        </div>
      </div>

      {/* Grid Canvas */}
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-zinc-950/60 border-b border-zinc-800/80 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              {config.fields.map((field) => (
                <th
                  key={field.name}
                  onClick={() => handleSort(field.name)}
                  className="px-6 py-3 cursor-pointer select-none hover:bg-zinc-900/60 hover:text-zinc-200 transition-colors group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>{field.label}</span>
                    {renderSortIcon(field.name)}
                  </div>
                </th>
              ))}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {isLoading ? (
              // Animated Skeleton Loaders
              Array.from({ length: pageSize }).map((_, rIdx) => (
                <tr key={`skeleton-row-${rIdx}`} className="hover:bg-zinc-900/10">
                  {config.fields.map((field) => (
                    <td key={`skeleton-cell-${field.name}`} className="px-6 py-4">
                      <div className="h-4 bg-zinc-800/70 animate-pulse rounded w-2/3" />
                    </td>
                  ))}
                  <td className="px-6 py-4 flex items-center justify-end gap-2.5">
                    <div className="h-4 bg-zinc-800/70 animate-pulse rounded w-12" />
                  </td>
                </tr>
              ))
            ) : paginatedRecords.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={config.fields.length + 1} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3 max-w-sm mx-auto">
                    <div className="w-12 h-12 rounded-full bg-zinc-950 flex items-center justify-center border border-zinc-850 text-zinc-500">
                      <AlertCircle className="w-6 h-6 text-zinc-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-300">No records found</h4>
                      <p className="text-xs text-zinc-500 mt-1">
                        There are no rows seeded or uploaded for the <code className="text-zinc-400 font-mono">{config.entity}</code> entity yet.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              // Active Record Rendering
              paginatedRecords.map((record) => (
                <tr key={record.id} className="hover:bg-zinc-900/30 group transition-colors">
                  {config.fields.map((field) => (
                    <td key={field.name} className="px-6 py-3.5 whitespace-nowrap">
                      {formatCellValue(record.data[field.name], field.type)}
                    </td>
                  ))}
                  <td className="px-6 py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(record)}
                          title="Edit Row"
                          className="p-1.5 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-950/20 border border-transparent hover:border-indigo-900/30 rounded transition-all duration-150"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(record.id)}
                          title="Delete Row"
                          className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 rounded transition-all duration-150"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {!isLoading && totalPages > 1 && (
        <div className="px-6 py-4 bg-zinc-950/20 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 mt-auto">
          <span>
            Showing <strong className="text-zinc-400">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong className="text-zinc-400">
              {Math.min(currentPage * pageSize, sortedRecords.length)}
            </strong>{' '}
            of <strong className="text-zinc-400">{sortedRecords.length}</strong> records
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-md outline-none transition-all duration-150 hover:bg-zinc-850 hover:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-zinc-400 font-semibold px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-md outline-none transition-all duration-150 hover:bg-zinc-850 hover:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
