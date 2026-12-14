import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const FormField = forwardRef(
  (
    {
      id,
      label,
      error,
      helperText,
      required = false,
      as = 'input',
      type = 'text',
      children,
      className = '',
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const fieldId = id || props.name;
    const errorId = error ? `${fieldId}-error` : undefined;
    const helperId = helperText ? `${fieldId}-helper` : undefined;
    const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

    const isPasswordInput = as === 'input' && type === 'password';
    const resolvedType = isPasswordInput ? (showPassword ? 'text' : 'password') : type;

    const baseInputClasses =
      'block w-full rounded-md border bg-white px-3 py-2 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-100';
    const stateClasses = error
      ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-1 focus:ring-[#B91C1C]'
      : 'border-[#D4D3CE] focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900';

    const combinedClasses = `${baseInputClasses} ${stateClasses} ${
      isPasswordInput ? 'pr-10' : ''
    } ${className}`.trim();

    return (
      <div className="space-y-1.5 text-left">
        {label ? (
          <label htmlFor={fieldId} className="block text-sm font-medium text-[#18181B]">
            {label}
            {required ? (
              <span className="ml-0.5 text-[#B91C1C]" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : null}

        {as === 'textarea' ? (
          <textarea
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={combinedClasses}
            {...props}
          />
        ) : as === 'select' ? (
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={combinedClasses}
            {...props}
          >
            {children}
          </select>
        ) : (
          <div className="relative">
            <input
              ref={ref}
              id={fieldId}
              type={resolvedType}
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy}
              className={combinedClasses}
              {...props}
            />
            {isPasswordInput ? (
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#71717A] hover:text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>
        )}

        {helperText && !error ? (
          <p id={helperId} className="text-xs text-[#71717A]">
            {helperText}
          </p>
        ) : null}

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#B91C1C]">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

FormField.displayName = 'FormField';

export default FormField;
