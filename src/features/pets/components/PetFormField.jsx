import { cloneElement, isValidElement } from 'react';
import './PetFormField.css';

// Campo padrão do formulário: label, controle, dica e mensagem de erro.
// O controle recebe id/aria-* automaticamente para manter a acessibilidade.
export function PetFormField({
  id,
  label,
  error,
  hint,
  required = false,
  className = '',
  children,
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
        'aria-required': required || undefined,
      })
    : children;

  return (
    <div className={`pet-form-field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="pet-form-required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {control}

      {hint && !error && (
        <p className="pet-form-hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="pet-form-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
