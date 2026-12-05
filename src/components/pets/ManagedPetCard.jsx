import { Link } from 'react-router';
import { PawPrint } from 'lucide-react';
import { ALL } from '../../constants/filters';
import { PET_STATUS, STATUS_FILTERS } from '../../constants/petStatuses';

const STATUS_LABELS = {
  [PET_STATUS.AVAILABLE]: 'Para adoção',
  [PET_STATUS.RECOVERING]: 'Em recuperação',
  [PET_STATUS.UNAVAILABLE]: 'Indisponível',
};

export function ManagedPetCard({ pet, onEdit, onDelete, onStatusChange, isUpdating }) {
  return (
    <article className="managed-pet-card">
      <Link
        className="managed-pet-photo-link"
        to={`/animais/${pet.id}`}
        aria-label={`Ver perfil de ${pet.name}`}
      >
        {pet.image ? (
          <img className="managed-pet-photo" src={pet.image} alt={pet.name} loading="lazy" />
        ) : (
          <span
            className="managed-pet-photo-placeholder"
            role="img"
            aria-label="Foto não disponível"
          >
            <PawPrint size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
      </Link>

      <div className="managed-pet-details">
        <span
          className={`managed-pet-status${pet.status === PET_STATUS.AVAILABLE ? ' is-available' : ''}`}
        >
          {STATUS_LABELS[pet.status] ?? pet.status}
        </span>
        <h2>
          <Link to={`/animais/${pet.id}`}>{pet.name}</Link>
        </h2>
        <p>{pet.type}</p>
      </div>

      <div className="managed-pet-actions">
        <button
          type="button"
          className="managed-pet-action"
          onClick={() => onEdit(pet)}
          aria-label={`Editar ${pet.name}`}
        >
          Editar
        </button>
        <label className="managed-pet-status-select">
          <span className="visually-hidden">Alterar status de {pet.name}</span>
          <select
            value={pet.status}
            disabled={isUpdating}
            onChange={(event) => onStatusChange(pet, event.target.value)}
          >
            {STATUS_FILTERS.filter((status) => status !== ALL).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status] ?? status}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="managed-pet-action is-danger"
          onClick={() => onDelete(pet)}
          aria-label={`Excluir ${pet.name}`}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}
