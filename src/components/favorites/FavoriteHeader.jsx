import { Link } from 'react-router';
import { ArrowRight, Heart } from 'lucide-react';

function formatSavedCount(count) {
  if (count === 0) return 'Nenhum animal salvo por enquanto';
  return count === 1 ? '1 animal salvo' : `${count} animais salvos`;
}

export function FavoriteHeader({ count }) {
  return (
    <header className="favorites-heading">
      <div className="favorites-heading-copy">
        <p className="section-eyebrow">Sua lista de corações</p>
        <h1>Meus favoritos</h1>
        <p className="favorites-counter">
          <span className="favorites-counter-heart" aria-hidden="true">
            <Heart size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          {formatSavedCount(count)}
          {count > 0 && (
            <span className="favorites-counter-hint">
              — os animais que você quer conhecer melhor.
            </span>
          )}
        </p>
      </div>

      <Link className="favorites-explore" to="/#pets">
        Explorar animais <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </header>
  );
}
