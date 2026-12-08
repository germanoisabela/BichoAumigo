import { useEffect } from 'react';
import { AlertTriangle, Check, Search, X } from 'lucide-react';
import './AdminUI.css';

export function AdminPageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="admin-page-heading">
      <div>
        {eyebrow && <p className="admin-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="admin-page-heading-actions">{actions}</div>}
    </header>
  );
}

export function AdminStatCard({ icon: Icon, label, value, hint, tone = 'amber', badge }) {
  return (
    <article className={`admin-stat-card admin-stat-card-${tone}`}>
      <div className="admin-stat-icon" aria-hidden="true">
        {Icon ? <Icon size={20} strokeWidth={1.8} /> : null}
      </div>
      <div className="admin-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        {hint && <small>{hint}</small>}
      </div>
      {badge}
    </article>
  );
}

export function AdminBadge({ tone = 'neutral', icon: Icon, children }) {
  return (
    <span className={`admin-badge admin-badge-${tone}`}>
      {Icon ? <Icon size={12} strokeWidth={2} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function AdminSearchField({ value, onChange, placeholder = 'Buscar...', label = 'Buscar' }) {
  return (
    <label className="admin-search-field">
      <span className="visually-hidden">{label}</span>
      <Search size={17} strokeWidth={1.8} aria-hidden="true" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function AdminFilterTabs({ options, value, onChange, label = 'Filtros' }) {
  return (
    <div className="admin-filter-tabs" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          className={`admin-filter-tab${value === option.value ? ' is-active' : ''}`}
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {typeof option.count === 'number' && <span>{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function AdminModal({
  eyebrow,
  title,
  onClose,
  children,
  footer,
  size = 'normal',
  busy = false,
}) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [busy, onClose]);

  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        className={`admin-modal admin-modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
      >
        <button
          className="admin-modal-close"
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Fechar"
        >
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>

        <header className="admin-modal-header">
          {eyebrow && <p className="admin-eyebrow">{eyebrow}</p>}
          <h2 id="admin-modal-title">{title}</h2>
        </header>

        <div className="admin-modal-body">{children}</div>

        {footer && <footer className="admin-modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}

export function AdminConfirmModal({
  eyebrow = 'Confirmação',
  title,
  description,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  tone = 'primary',
  onConfirm,
  onClose,
  busy = false,
  error = '',
}) {
  return (
    <AdminModal
      eyebrow={eyebrow}
      title={title}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={onClose}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            className={`admin-button ${
              tone === 'danger' ? 'admin-button-danger' : 'admin-button-primary'
            }`}
            type="button"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Processando...' : confirmLabel}
          </button>
        </>
      }
    >
      {description && <p className="admin-modal-description">{description}</p>}
      {children}
      {error && (
        <p className="admin-modal-error" role="alert">
          <AlertTriangle size={15} strokeWidth={1.9} aria-hidden="true" /> {error}
        </p>
      )}
    </AdminModal>
  );
}

export function AdminEmptyState({ title = 'Nada por aqui', children }) {
  return (
    <div className="admin-empty-state">
      <span className="admin-empty-icon" aria-hidden="true">
        <Check size={20} strokeWidth={1.8} />
      </span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}

export function AdminNotice({ tone = 'success', children }) {
  return (
    <p className={`admin-notice admin-notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
