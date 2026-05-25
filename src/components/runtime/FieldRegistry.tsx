import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';

export interface FieldProps {
  field: {
    name: string;
    label: string;
    type: string;
    required?: boolean;
    options?: string[];
  };
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
}

// 1. Text Input Field
export const TextInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={field.name}
        type="text"
        placeholder={`Enter ${field.label.toLowerCase()}`}
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 placeholder-zinc-500 outline-none transition-all duration-200`}
        {...register(field.name)}
      />
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 2. Email Input Field
export const EmailInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={field.name}
        type="email"
        placeholder="example@domain.com"
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 placeholder-zinc-500 outline-none transition-all duration-200`}
        {...register(field.name)}
      />
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 3. Number Input Field
export const NumberInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={field.name}
        type="number"
        placeholder="0"
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 placeholder-zinc-500 outline-none transition-all duration-200`}
        {...register(field.name)}
      />
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 4. Textarea Input Field
export const TextareaInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <textarea
        id={field.name}
        rows={3}
        placeholder={`Enter details for ${field.label.toLowerCase()}`}
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 placeholder-zinc-500 outline-none resize-none transition-all duration-200`}
        {...register(field.name)}
      />
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 5. Select Dropdown Input Field
export const SelectInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  const options = Array.isArray(field.options) ? field.options : [];
  
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <select
        id={field.name}
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 outline-none transition-all duration-200`}
        {...register(field.name)}
      >
        <option value="">Select option</option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-zinc-950 text-zinc-100">
            {opt}
          </option>
        ))}
      </select>
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 6. Checkbox Toggle Input Field
export const CheckboxInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center gap-3 py-1">
        <input
          id={field.name}
          type="checkbox"
          className="w-4 h-4 rounded text-indigo-600 bg-zinc-950 border-zinc-800 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
          {...register(field.name)}
        />
        <label htmlFor={field.name} className="text-sm font-medium text-zinc-300 cursor-pointer select-none">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
      </div>
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 7. Date Input Field
export const DateInput: React.FC<FieldProps> = ({ field, register, errors }) => {
  const errorMsg = errors[field.name]?.message as string | undefined;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={field.name} className="text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={field.name}
        type="date"
        className={`w-full bg-zinc-950 border ${
          errorMsg ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'
        } focus:ring-1 text-zinc-100 rounded-lg py-2 px-3 outline-none transition-all duration-200`}
        {...register(field.name)}
      />
      {errorMsg && <span className="text-xs text-red-500 font-medium">{errorMsg}</span>}
    </div>
  );
};

// 8. Fallback for Unknown / Unsupported Fields
export const UnsupportedFieldFallback: React.FC<FieldProps> = ({ field }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full border border-dashed border-zinc-800 bg-zinc-950/40 rounded-lg p-3">
      <span className="text-sm font-medium text-zinc-400">{field.label}</span>
      <div className="text-xs text-red-400 font-medium bg-red-950/20 border border-red-900/30 rounded py-1.5 px-2.5 w-fit">
        Unsupported field type: <code className="text-red-300">{field.type}</code>
      </div>
    </div>
  );
};

// Component Registry Mapping
export const FieldRegistry: Record<string, React.FC<FieldProps>> = {
  text: TextInput,
  email: EmailInput,
  number: NumberInput,
  textarea: TextareaInput,
  select: SelectInput,
  checkbox: CheckboxInput,
  date: DateInput,
};

/**
 * Returns the matching registry component, defaulting to the fallback component for unknown types.
 */
export function getFieldComponent(type: string): React.FC<FieldProps> {
  const normalizedType = String(type).toLowerCase();
  return FieldRegistry[normalizedType] || UnsupportedFieldFallback;
}
