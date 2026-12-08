import { Link } from 'react-router';
import { ArrowRight, Heart, MapPin } from 'lucide-react';

function shortAge(age) {
  return age ? age.replace('Aproximadamente ', '') : null;
}

export function FavoritePetCard({ pet, onRemove }) {
  const meta = [pet.type, pet.size, shortAge(pet.age)].filter(Boolean).join(' · ');
  const available = pet.status === 'Disponível';
  const profilePath = `/animais/${pet.id}`;

  return (
    <article className="favorite-card">
      <div className="favorite-card-media">
        <Link
          className="favorite-card-photo-link"
          to={profilePath}
          aria-label={`Ver perfil de ${pet.name}`}
        >
          {pet.image ? (
            <img
              className="favorite-card-photo"
              src={pet.image}
              alt={
                pet.illustrativeImage
                  ? `${pet.name}, imagem ilustrativa`
                  : `${pet.name}, ${pet.type.toLowerCase()} para adoção`
              }
              loading="lazy"
            />
          ) : (
            <div
              className="favorite-card-photo favorite-card-placeholder"
              role="img"
              aria-label={`Foto de ${pet.name} não disponível`}
            >
              Foto não disponível
            </div>
          )}

          {pet.illustrativeImage && (
            <span className="favorite-card-image-disclaimer">Imagem ilustrativa</span>
          )}
          <span className={`favorite-card-status${available ? '' : ' status-other'}`}>
            {pet.status}
          </span>
        </Link>

        <button
          className="favorite-card-heart"
          type="button"
          onClick={() => onRemove(pet)}
          aria-label={`Remover ${pet.name} dos favoritos`}
        >
          <Heart size={16} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />
        </button>
      </div>

      <div className="favorite-card-body">
        <div className="favorite-card-title">
          <h3>
            <Link to={profilePath}>{pet.name}</Link>
          </h3>
          {pet.sex && <span className="favorite-card-sex">{pet.sex}</span>}
        </div>

        {meta && <p className="favorite-card-meta">{meta}</p>}

        <p className="favorite-card-owner">
          <span aria-hidden="true">
            <MapPin size={16} strokeWidth={1.75} />
          </span>
          {pet.owner?.name}
          {pet.owner?.location ? ` · ${pet.owner.location}` : ''}
        </p>

        <Link className="favorite-card-link" to={profilePath}>
          Ver perfil <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
