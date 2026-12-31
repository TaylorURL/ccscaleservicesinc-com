import { AlertCircle, ChevronDown } from 'lucide-react';
import { iconSize } from '../../constants/icons/IconSizeConstants';

/**
 * Guidance goes in the hint, not a placeholder, which vanishes once typing
 * starts. The message slot is always reserved so fields below don't move.
 */
export default function FormField({
  id,
  name,
  label,
  as = 'input',
  type = 'text',
  required = false,
  hint,
  error,
  className = '',
  children,
  ...control
}) {
  const described = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ');

  const shared = {
    id,
    name: name || id,
    required,
    'aria-required': required || undefined,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': described || undefined,
    ...control,
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>

      {as === 'select' ? (
        <div className="relative">
          <select {...shared} className={`field field-select ${className}`.trim()}>
            {children}
          </select>
          <ChevronDown size={iconSize.text} className="field-select-chevron" aria-hidden="true" />
        </div>
      ) : as === 'textarea' ? (
        <textarea {...shared} className={`field resize-y ${className}`.trim()} />
      ) : (
        <input {...shared} type={type} className={`field ${className}`.trim()} />
      )}

      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {/* role="alert" only with a message, so screen readers don't get an empty region. */}
      <p id={`${id}-error`} className="field-error" role={error ? 'alert' : undefined}>
        {error && (
          <>
            <span className="icon-lead">
              <AlertCircle size={iconSize.text} aria-hidden="true" />
            </span>
            {error}
          </>
        )}
      </p>
    </div>
  );
}
