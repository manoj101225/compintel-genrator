import { z } from 'zod';

export interface ConfigField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
}

export interface AppMetadataConfig {
  version: number;
  entity: string;
  title: string;
  fields: ConfigField[];
}

/**
 * Dynamically compiles an array of field configurations into a single Zod schema.
 * Conforms to Zod v4 options structures, resolving compiler errors while keeping full validation integrity.
 */
export function compileZodSchema(fields: any[]): z.ZodObject<any> {
  const shape: Record<string, z.ZodTypeAny> = {};

  if (!Array.isArray(fields)) {
    return z.object({});
  }

  fields.forEach((field: any) => {
    if (!field || typeof field !== 'object' || !field.name) {
      return;
    }

    const name = String(field.name);
    const label = field.label ? String(field.label) : name;
    const required = !!field.required;
    const type = field.type ? String(field.type).toLowerCase() : 'text';

    switch (type) {
      case 'text':
      case 'textarea':
        if (required) {
          shape[name] = z
            .string({ message: `${label} is required` })
            .trim()
            .min(1, { message: `${label} is required` });
        } else {
          shape[name] = z
            .string({ message: `${label} must be text` })
            .trim()
            .optional()
            .or(z.literal(''));
        }
        break;

      case 'email':
        if (required) {
          shape[name] = z
            .string({ message: `${label} is required` })
            .trim()
            .min(1, { message: `${label} is required` })
            .email({ message: 'Invalid email address' });
        } else {
          shape[name] = z
            .string({ message: `${label} must be text` })
            .trim()
            .email({ message: 'Invalid email address' })
            .optional()
            .or(z.literal(''));
        }
        break;

      case 'number':
        const preprocessNum = (val: any) => {
          if (val === '' || val === undefined || val === null) {
            return undefined;
          }
          const num = Number(val);
          return isNaN(num) ? val : num;
        };

        if (required) {
          shape[name] = z.preprocess(
            preprocessNum,
            z.number({ message: `${label} is required` })
          );
        } else {
          shape[name] = z.preprocess(
            preprocessNum,
            z
              .number({ message: `${label} must be a number` })
              .optional()
              .nullable()
          );
        }
        break;

      case 'select':
        const options = Array.isArray(field.options) ? field.options.map(String) : [];

        if (required) {
          if (options.length > 0) {
            shape[name] = z
              .string({ message: `${label} is required` })
              .min(1, { message: `${label} is required` })
              .refine((val) => options.includes(val), {
                message: `Please select a valid option: ${options.join(', ')}`,
              });
          } else {
            shape[name] = z
              .string({ message: `${label} is required` })
              .min(1, { message: `${label} is required` });
          }
        } else {
          shape[name] = z
            .string({ message: `${label} must be a selection` })
            .optional()
            .or(z.literal(''));
        }
        break;

      case 'checkbox':
        if (required) {
          shape[name] = z
            .boolean({ message: `${label} must be true or false` })
            .refine((val) => val === true, {
              message: `${label} must be selected`,
            });
        } else {
          shape[name] = z
            .boolean({ message: `${label} must be true or false` })
            .optional()
            .default(false);
        }
        break;

      case 'date':
        if (required) {
          shape[name] = z
            .string({ message: `${label} is required` })
            .min(1, { message: `${label} is required` })
            .refine((val) => !isNaN(Date.parse(val)), {
              message: 'Invalid date format',
            });
        } else {
          shape[name] = z
            .string({ message: `${label} must be a date string` })
            .optional()
            .or(z.literal(''))
            .refine((val) => !val || !isNaN(Date.parse(val)), {
              message: 'Invalid date format',
            });
        }
        break;

      default:
        shape[name] = z.any().optional();
        break;
    }
  });

  return z.object(shape);
}
