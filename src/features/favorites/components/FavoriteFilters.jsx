import { Search } from 'lucide-react';
import { CATEGORIES } from '../../pets/constants/categories';
import { ALL } from '../../pets/constants/filters';
import { STATUS_FILTERS } from '../../pets/constants/petStatuses';

// Barra de busca e filtros da lista de favoritos. O estado fica na página;
// este componente apenas exibe e avisa as mudanças.
export function FavoriteFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  showReset,
  onReset,
}) {
  return (
    <section className="favorites-filters" aria-label="Buscar e filtrar favoritos">
      <div className="favorites-filters-top">
        <label className="favorites-search">
          <span className="visually-hidden">Buscar favorito por nome, raça ou responsável</span>
          <Search size={18} strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar por nome, raça ou responsável"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </label>

        <div className="favorites-selects">
          <label className="favorites-select">
            <span>Status</span>
            <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
              {STATUS_FILTERS.map((option) => (
                <option key={option} value={option}>
                  {option === ALL ? 'Todos' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="favorites-select">
            <span>Ordenar por</span>
            <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
              <option value="recentes">Adicionados recentemente</option>
              <option value="antigos">Adicionados há mais tempo</option>
              <option value="nome">Nome A–Z</option>
            </select>
          </label>
        </div>
      </div>

      <fieldset className="favorites-categories">
        <legend className="visually-hidden">Filtrar por categoria</legend>
        {CATEGORIES.map((item) => (
          <button
            className="favorites-category"
            key={item.name}
            type="button"
            aria-pressed={category === item.name}
            onClick={() => onCategoryChange(item.name)}
          >
            <span aria-hidden="true">
              <item.icon size={16} strokeWidth={1.75} />
            </span>
            {item.label}
          </button>
        ))}
      </fieldset>

      {showReset && (
        <button className="favorites-reset" type="button" onClick={onReset}>
          Limpar filtros
        </button>
      )}
    </section>
  );
}
