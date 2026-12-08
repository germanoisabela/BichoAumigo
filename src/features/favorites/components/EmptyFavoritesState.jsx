import { Link } from 'react-router';
import { ArrowRight, PawPrint, Search } from 'lucide-react';

// `filtering` separa "nunca salvei nada" de "os filtros não encontraram nada".
export function EmptyFavoritesState({ filtering = false, onReset }) {
  if (filtering) {
    return (
      <div className="favorites-empty favorites-empty-compact" role="status">
        <span className="favorites-empty-icon" aria-hidden="true">
          <Search size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2>Nenhum favorito com esses filtros</h2>
        <p>Tente outro nome, categoria ou status para encontrar o animal que você salvou.</p>
        <button className="favorites-cta" type="button" onClick={onReset}>
          Limpar filtros
        </button>
      </div>
    );
  }

  return (
    <div className="favorites-empty" role="status">
      <span className="favorites-empty-icon" aria-hidden="true">
        <PawPrint size={20} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h2>Sua lista de favoritos está vazia</h2>
      <p>
        Toque no coração dos animais que você gostaria de conhecer. Eles ficam guardados aqui para
        quando você quiser voltar.
      </p>
      <Link className="favorites-cta" to="/#pets">
        Explorar animais para adotar <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  );
}
