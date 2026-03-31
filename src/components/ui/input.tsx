import { forwardRef } from 'react';
import { cn } from '@/lib/utils/cn';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

// ─── Input ───────────────────────────────────────────────────
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'dark';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      hint,
      error,
      success,
      leftIcon,
      rightIcon,
      variant = 'default',
      type = 'text',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    const variants = {
      default:
        'border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-primary focus:ring-primary/20',
      filled:
        'border border-gray-100 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-primary focus:ring-primary/20 focus:bg-white',
      dark:
        'border border-gray-700 bg-gray-800/50 text-white placeholder-gray-500 focus:border-primary focus:ring-primary/20',
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium mb-1.5',
              variant === 'dark' ? 'text-gray-300' : 'text-gray-700'
            )}
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            className={cn(
              'w-full rounded-xl px-4 py-3 text-sm transition-all duration-200',
              'focus:outline-none focus:ring-2',
              variants[variant],
              leftIcon && 'pl-10',
              (rightIcon || error || success) && 'pr-10',
              error && 'border-red-400 focus:border-red-400 focus:ring-red-200',
              success && 'border-emerald-400 focus:border-emerald-400 focus:ring-emerald-200',
              className
            )}
            {...props}
          />

          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {error ? (
              <AlertCircle size={16} className="text-red-500" />
            ) : success ? (
              <CheckCircle2 size={16} className="text-emerald-500" />
            ) : (
              rightIcon && (
                <span className="text-gray-400">{rightIcon}</span>
              )
            )}
          </div>
        </div>

        {(hint || error || success) && (
          <p
            className={cn(
              'mt-1.5 text-xs',
              error
                ? 'text-red-500'
                : success
                ? 'text-emerald-500'
                : variant === 'dark'
                ? 'text-gray-400'
                : 'text-gray-500'
            )}
          >
            {error || success || hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// ─── Textarea ────────────────────────────────────────────────
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  variant?: 'default' | 'filled' | 'dark';
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, label, hint, error, variant = 'default', id, ...props },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    const variants = {
      default:
        'border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-primary focus:ring-primary/20',
      filled:
        'border border-gray-100 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-primary focus:ring-primary/20 focus:bg-white',
      dark:
        'border border-gray-700 bg-gray-800/50 text-white placeholder-gray-500 focus:border-primary focus:ring-primary/20',
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium mb-1.5',
              variant === 'dark' ? 'text-gray-300' : 'text-gray-700'
            )}
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl px-4 py-3 text-sm transition-all duration-200 resize-none',
            'focus:outline-none focus:ring-2',
            variants[variant],
            error &&
              'border-red-400 focus:border-red-400 focus:ring-red-200',
            className
          )}
          {...props}
        />

        {(hint || error) && (
          <p
            className={cn(
              'mt-1.5 text-xs',
              error ? 'text-red-500' : 'text-gray-500'
            )}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// ─── Select ──────────────────────────────────────────────────
export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  variant?: 'default' | 'filled' | 'dark';
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      hint,
      error,
      options,
      placeholder,
      variant = 'default',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    const variants = {
      default:
        'border border-gray-200 bg-white text-gray-900 focus:border-primary focus:ring-primary/20',
      filled:
        'border border-gray-100 bg-gray-50 text-gray-900 focus:border-primary focus:ring-primary/20',
      dark:
        'border border-gray-700 bg-gray-800/50 text-white focus:border-primary focus:ring-primary/20',
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium mb-1.5',
              variant === 'dark' ? 'text-gray-300' : 'text-gray-700'
            )}
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </label>
        )}

        <select
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl px-4 py-3 text-sm transition-all duration-200',
            'focus:outline-none focus:ring-2 appearance-none cursor-pointer',
            variants[variant],
            error &&
              'border-red-400 focus:border-red-400 focus:ring-red-200',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {(hint || error) && (
          <p
            className={cn(
              'mt-1.5 text-xs',
              error ? 'text-red-500' : 'text-gray-500'
            )}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export { Input, Textarea, Select };