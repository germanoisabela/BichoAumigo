import { Check, Search } from 'lucide-react';
import { PET_STATUS } from '../../constants/petStatuses';

const FILTER_OPTIONS = [
  { value: PET_STATUS.AVAILABLE, label: 'Para adoção' },
  { value: PET_STATUS.RECOVERING, label: 'Em recuperação' },
  { value: PET_STATUS.UNAVAILABLE, label: 'Indisponível / adotado' },
];

export function PetStatusFilters({ selectedStatuses, onToggleStatus, search, onSearchChange }) {
  return (
    <section className="managed-filters" aria-label="Buscar e filtrar animais">
      <label className="managed-search">
        <Search size={18} strokeWidth={1.75} aria-hidden="true" />
        <span className="visually-hidden">Buscar animal pelo nome ou espécie</span>
        <input
          type="search"
          value={search}
          placeholder="Buscar por nome ou espécie"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <fieldset className="managed-status-filters">
        <legend>Filtrar por status</legend>
        {FILTER_OPTIONS.map((option) => (
          <label key={option.value}>
            <input
              type="checkbox"
              checked={selectedStatuses.includes(option.value)}
              onChange={() => onToggleStatus(option.value)}
            />
            <span className="managed-filter-check" aria-hidden="true">
              {selectedStatuses.includes(option.value) && (
                <Check size={14} strokeWidth={2} aria-hidden="true" />
              )}
            </span>
            {option.label}
          </label>
        ))}
      </fieldset>
    </section>
  );
}
