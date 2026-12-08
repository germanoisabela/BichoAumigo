import { useState } from 'react';
import { AdminModal } from './AdminUI';

export function AdminCatalogItemModal({ type, item, species, onClose, onSave, saving, error }) {
  const isSpecies = type === 'especie';
  const [name, setName] = useState(item?.name ?? '');
  const [speciesId, setSpeciesId] = useState(String(item?.speciesId ?? species[0]?.id ?? ''));

  function handleSubmit(event) {
    event.preventDefault();
    onSave(
      isSpecies ? { nome: name.trim() } : { nome: name.trim(), id_especie: Number(speciesId) },
    );
  }

  return (
    <AdminModal
      eyebrow="Catálogo"
      title={`${item ? 'Editar' : 'Adicionar'} ${isSpecies ? 'espécie' : 'raça'}`}
      onClose={onClose}
      busy={saving}
      footer={
        <>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button
            className="admin-button admin-button-primary"
            type="submit"
            form="admin-catalog-form"
            disabled={saving || name.trim().length < 2}
          >
            {saving ? 'Salvando...' : item ? 'Salvar alterações' : 'Adicionar'}
          </button>
        </>
      }
    >
      <form className="admin-form" id="admin-catalog-form" onSubmit={handleSubmit}>
        {!isSpecies && (
          <label className="admin-field">
            Espécie
            <select
              required
              value={speciesId}
              onChange={(event) => setSpeciesId(event.target.value)}
            >
              {species.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="admin-field">
          Nome {isSpecies ? 'da espécie' : 'da raça'}
          <input
            autoFocus
            required
            maxLength={100}
            value={name}
            placeholder={isSpecies ? 'Ex.: Réptil' : 'Ex.: SRD - Sem Raça Definida'}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        {error && (
          <p className="admin-modal-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </AdminModal>
  );
}
