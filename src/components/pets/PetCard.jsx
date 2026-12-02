import { Link } from 'react-router';
import { useFavorites } from '../../hooks/useFavorites';
import './PetCard.css';

export function PetCard({ pet }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(pet.id);

  return (
    <article className="pet-card">
      <Link
        className="pet-card-open"
        to={`/animais/${pet.id}`}
        aria-label={`Ver perfil de ${pet.name}`}
      >
        <div className="pet-photo-wrap">
          {pet.image ? (
            <img className="pet-photo" src={pet.image} alt={pet.name} loading="lazy" />
          ) : (
            <div
              className="pet-photo pet-photo-placeholder"
              role="img"
              aria-label={`Foto de ${pet.name} não disponível`}
            >
              Foto não disponível
            </div>
          )}
          <span
            className={`pet-status${pet.status === 'Disponível' ? ' status-available' : ' status-other'}`}
          >
            {pet.status}
          </span>
        </div>
        <div className="pet-card-info">
          <div>
            <h3>{pet.name}</h3>
            <p>{pet.type}</p>
          </div>
          <span className="pet-card-arrow" aria-hidden="true">
            →
          </span>
        </div>
      </Link>
      <button
        type="button"
        className={`pet-favorite${favorite ? ' is-favorite' : ''}`}
        aria-label={
          favorite ? `Remover ${pet.name} dos favoritos` : `Adicionar ${pet.name} aos favoritos`
        }
        aria-pressed={favorite}
        onClick={() => toggleFavorite(pet.id)}
      >
        <span aria-hidden="true">{favorite ? '♥' : '♡'}</span>
      </button>
    </article>
  );
}
