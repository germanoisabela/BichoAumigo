import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PET_STATUS_OPTIONS } from '../../constants/petForm';
import { SponsorshipOptionsFields } from './SponsorshipOptionsFields';

export function EditPetModal({ pet, onClose, onSave, saving, error }) {
  const [values, setValues] = useState({
    name: pet.name,
    description: pet.description ?? '',
    status: pet.status,
    sponsorshipEnabled: pet.sponsorshipEnabled,
    pixKey: pet.pixKey,
    needs: pet.needs,
  });

  function handleChange(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  function handleSubmit(event) {
    event.preventDefault();
    onSave(values);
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
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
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
              value={values.name}
              onChange={(event) => handleChange('name', event.target.value)}
            />
          </label>

          <label>
            História e descrição
            <textarea
              maxLength={1500}
              value={values.description}
              onChange={(event) => handleChange('description', event.target.value)}
            />
          </label>

          <label>
            Status do anúncio
            <select
              value={values.status}
              onChange={(event) => handleChange('status', event.target.value)}
            >
              {PET_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <SponsorshipOptionsFields
            values={values}
            onChange={handleChange}
            idPrefix={`edit-pet-${pet.id}`}
          />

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
              disabled={saving || !values.name.trim()}
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
