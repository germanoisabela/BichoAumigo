import { Link } from 'react-router';
import { ArrowRight, Heart } from 'lucide-react';
import { useFavorites } from '../../favorites/hooks/useFavorites';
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
            <img
              className="pet-photo"
              src={pet.image}
              alt={pet.illustrativeImage ? `${pet.name}, imagem ilustrativa` : pet.name}
              loading="lazy"
            />
          ) : (
            <div
              className="pet-photo pet-photo-placeholder"
              role="img"
              aria-label={`Foto de ${pet.name} não disponível`}
            >
              Foto não disponível
            </div>
          )}
          {pet.illustrativeImage && (
            <span className="pet-image-disclaimer">Imagem ilustrativa</span>
          )}
          <span
            className={`pet-status${pet.status === 'Disponível' ? ' status-available' : ' status-other'}`}
          >
            {pet.status}
          </span>
        </div>
        <div className="pet-card-info">
          <div className="pet-card-copy">
            <h3>{pet.name}</h3>
            <p>{pet.type}</p>
            {(pet.age || pet.size) && (
              <div className="pet-card-meta">
                {pet.age && <span>{pet.age}</span>}
                {pet.size && <span>{pet.size}</span>}
              </div>
            )}
          </div>
          <span className="pet-card-arrow" aria-hidden="true">
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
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
        <Heart
          size={18}
          strokeWidth={1.75}
          fill={favorite ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}
