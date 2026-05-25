'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { compileZodSchema } from '@/lib/runtime/validation';
import { getFieldComponent } from './FieldRegistry';

interface DynamicFormProps {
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
  onSubmit: (data: any) => void | Promise<void>;
  initialData?: Record<string, any>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export const DynamicForm: React.FC<DynamicFormProps> = ({
  config,
  onSubmit,
  initialData = {},
  isLoading = false,
  onCancel,
}) => {
  // Compile the Zod schema from metadata configurations dynamically
  const schema = compileZodSchema(config.fields);

  // Initialize React Hook Form with Zod schema resolver
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialData,
  });

  // Automatically reset the form whenever initialData values update
  useEffect(() => {
    reset(initialData);
  }, [initialData, reset]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 w-full max-w-2xl bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-xl p-6 shadow-xl"
    >
      <div className="border-b border-zinc-800 pb-3">
        <h3 className="text-lg font-semibold text-zinc-100">{config.title} Entry</h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Fill out the metadata-driven form below. Required fields are marked with an asterisk (*).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {config.fields.map((field) => {
          const FieldComponent = getFieldComponent(field.type);
          
          // Determine if this component spans full-width (textarea or fallback)
          const isFullWidth = field.type === 'textarea' || getFieldComponent(field.type).name === 'UnsupportedFieldFallback';

          return (
            <div key={field.name} className={isFullWidth ? 'md:col-span-2' : ''}>
              <FieldComponent field={field} register={register} errors={errors} />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading || isSubmitting}
            className="px-4 py-2 text-sm font-medium text-zinc-400 bg-transparent hover:bg-zinc-800 border border-zinc-800 hover:text-zinc-200 rounded-lg outline-none transition-all duration-200 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={() => reset(initialData)}
          disabled={isLoading || isSubmitting}
          className="px-4 py-2 text-sm font-medium text-zinc-400 bg-transparent hover:bg-zinc-800 border border-zinc-800 hover:text-zinc-200 rounded-lg outline-none transition-all duration-200 disabled:opacity-50"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-lg outline-none transition-all duration-200 shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading || isSubmitting ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Submitting...</span>
            </div>
          ) : (
            'Save Changes'
          )}
        </button>
      </div>
    </form>
  );
};
