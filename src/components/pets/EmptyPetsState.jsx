import { Link } from 'react-router';

export function EmptyPetsState({ filtering = false, onClearFilters }) {
  return (
    <section className="managed-empty-state" aria-live="polite">
      <span className="managed-empty-icon" aria-hidden="true">
        🐾
      </span>
      <h2>
        {filtering ? 'Nenhum bichinho encontrado' : 'Sua lista está esperando o primeiro pet'}
      </h2>
      <p>
        {filtering
          ? 'Tente outro nome ou ajuste os filtros de status para ver seus animais.'
          : 'Cadastre um animal para começar a montar sua lista de anúncios.'}
      </p>
      {onClearFilters && (
        <button type="button" className="managed-button-secondary" onClick={onClearFilters}>
          Limpar filtros
        </button>
      )}
      <Link className="managed-button-primary" to="/cadastrar-animal">
        + Cadastrar novo animal
      </Link>
    </section>
  );
}
