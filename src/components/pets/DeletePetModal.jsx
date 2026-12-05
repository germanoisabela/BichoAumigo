import { useEffect } from 'react';
import { TriangleAlert, X } from 'lucide-react';

export function DeletePetModal({ pet, onClose, onConfirm, deleting, error }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !deleting) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, deleting]);

  return (
    <div
      className="managed-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onClose();
      }}
    >
      <section
        className="managed-modal managed-delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-managed-pet-title"
        aria-describedby="delete-managed-pet-description"
      >
        <button
          className="managed-modal-close"
          type="button"
          onClick={onClose}
          disabled={deleting}
          aria-label="Fechar confirmação"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className="managed-delete-icon" aria-hidden="true">
          <TriangleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 id="delete-managed-pet-title">Remover {pet.name}?</h2>
        <p id="delete-managed-pet-description">
          O anúncio será excluído e deixará de aparecer na lista de animais. Esta ação não pode ser
          desfeita.
        </p>
        {error && (
          <p className="managed-modal-error" role="alert">
            {error}
          </p>
        )}
        <div className="managed-modal-actions">
          <button
            type="button"
            className="managed-button-secondary"
            onClick={onClose}
            disabled={deleting}
          >
            Manter animal
          </button>
          <button
            type="button"
            className="managed-button-danger"
            onClick={onConfirm}
            disabled={deleting}
            autoFocus
          >
            {deleting ? 'Removendo...' : 'Sim, remover'}
          </button>
        </div>
      </section>
    </div>
  );
}
