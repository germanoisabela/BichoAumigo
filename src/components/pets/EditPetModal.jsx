import { useEffect, useState } from 'react';
import { PET_STATUS_OPTIONS } from '../../constants/petForm';

export function EditPetModal({ pet, onClose, onSave, saving, error }) {
  const [name, setName] = useState(pet.name);
  const [description, setDescription] = useState(pet.description ?? '');
  const [status, setStatus] = useState(pet.status);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  function handleSubmit(event) {
    event.preventDefault();
    onSave({ name, description, status });
  }

  return (
    <div
      className="managed-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="managed-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-managed-pet-title"
      >
        <button
          className="managed-modal-close"
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Fechar edição"
        >
          ×
        </button>
        <p className="section-eyebrow">Atualizar anúncio</p>
        <h2 id="edit-managed-pet-title">Editar {pet.name}</h2>

        <form className="managed-modal-form" onSubmit={handleSubmit}>
          <label>
            Nome do animal
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label>
            História e descrição
            <textarea
              maxLength={1500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <label>
            Status do anúncio
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {PET_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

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
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="managed-button-primary"
              disabled={saving || !name.trim()}
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
