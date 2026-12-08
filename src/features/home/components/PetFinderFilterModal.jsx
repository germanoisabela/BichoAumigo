import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { CATEGORIES } from '../../pets/constants/categories';
import { ALL } from '../../pets/constants/filters';
import { PET_STATUS, STATUS_FILTERS } from '../../pets/constants/petStatuses';

const CARE_OPTIONS = ['Vacinado', 'Castrado', 'Dócil com crianças', 'Convive bem com outros pets'];

const AGE_OPTIONS = [
  { value: 'Filhote', label: 'Filhote (até 11 meses)' },
  { value: 'Adulto', label: 'Adulto (1 a 7 anos)' },
  { value: 'Idoso', label: 'Idoso (8 anos ou mais)' },
];

function initialDraft(category, status, filters) {
  return {
    category,
    status,
    size: filters.size,
    sex: filters.sex,
    ageGroup: filters.ageGroup,
    care: [...filters.care],
    location: filters.location,
  };
}

export function PetFinderFilterModal({ category, status, filters, onApply, onClear, onClose }) {
  const dialogRef = useRef(null);
  const [draft, setDraft] = useState(() => initialDraft(category, status, filters));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function updateDraft(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function toggleCare(option) {
    setDraft((current) => ({
      ...current,
      care: current.care.includes(option)
        ? current.care.filter((item) => item !== option)
        : [...current.care, option],
    }));
  }

  function clearDraft() {
    setDraft(initialDraft(ALL, ALL, { size: '', sex: '', ageGroup: '', care: [], location: '' }));
    onClear();
  }

  function handleSubmit(event) {
    event.preventDefault();
    onApply(draft);
  }

  return (
    <dialog
      className="pet-finder-dialog"
      ref={dialogRef}
      aria-labelledby="pet-finder-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <section className="pet-finder-modal">
        <header className="pet-finder-modal-heading">
          <div>
            <p className="section-eyebrow">Busca personalizada</p>
            <h2 id="pet-finder-title">Encontre seu novo amigo</h2>
            <p>Conte um pouco sobre o pet que combina com a sua família.</p>
          </div>
          <button
            className="pet-finder-modal-close"
            type="button"
            aria-label="Fechar filtros"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <form className="pet-finder-modal-form" onSubmit={handleSubmit}>
          <div className="finder-form-grid">
            <label className="finder-field">
              <span>Espécie</span>
              <select
                value={draft.category}
                onChange={(event) => updateDraft('category', event.target.value)}
              >
                {CATEGORIES.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="finder-field">
              <span>Porte</span>
              <select
                value={draft.size}
                onChange={(event) => updateDraft('size', event.target.value)}
              >
                <option value="">Indiferente</option>
                <option value="Pequeno">Pequeno</option>
                <option value="Médio">Médio</option>
                <option value="Grande">Grande</option>
              </select>
            </label>

            <label className="finder-field">
              <span>Sexo</span>
              <select
                value={draft.sex}
                onChange={(event) => updateDraft('sex', event.target.value)}
              >
                <option value="">Indiferente</option>
                <option value="Macho">Macho</option>
                <option value="Fêmea">Fêmea</option>
              </select>
            </label>

            <label className="finder-field">
              <span>Faixa etária</span>
              <select
                value={draft.ageGroup}
                onChange={(event) => updateDraft('ageGroup', event.target.value)}
              >
                <option value="">Todas as idades</option>
                {AGE_OPTIONS.map((age) => (
                  <option key={age.value} value={age.value}>
                    {age.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="finder-field">
              <span>Status</span>
              <select
                value={draft.status}
                onChange={(event) => updateDraft('status', event.target.value)}
              >
                {STATUS_FILTERS.map((petStatus) => (
                  <option key={petStatus} value={petStatus}>
                    {petStatus === ALL
                      ? 'Todos'
                      : petStatus === PET_STATUS.AVAILABLE
                        ? 'Disponível'
                        : petStatus}
                  </option>
                ))}
              </select>
            </label>

            <label className="finder-field">
              <span>Bairro ou cidade</span>
              <input
                type="search"
                value={draft.location}
                onChange={(event) => updateDraft('location', event.target.value)}
                placeholder="Ex.: Vila Mariana, São Paulo"
              />
            </label>
          </div>

          <fieldset className="finder-care-options">
            <legend>Cuidados e convivência</legend>
            <div className="finder-care-grid">
              {CARE_OPTIONS.map((option) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={draft.care.includes(option)}
                    onChange={() => toggleCare(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            <p className="finder-help">
              A compatibilidade com crianças e outros pets é filtrada quando está descrita no perfil
              do animal.
            </p>
          </fieldset>

          <footer className="pet-finder-modal-actions">
            <button className="finder-clear-button" type="button" onClick={clearDraft}>
              Limpar filtros
            </button>
            <button className="finder-apply-button" type="submit">
              Ver animais encontrados <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </footer>
        </form>
      </section>
    </dialog>
  );
}
