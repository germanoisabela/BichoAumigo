import {
  Calendar,
  EyeOff,
  Heart,
  Mail,
  MapPin,
  PawPrint,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { AdminBadge, AdminModal, AdminNotice } from './AdminUI';
import { formatAdminDate, formatAdminDateTime } from '../utils/admin';

export function AdminPetDetailsModal({ pet, onClose, onEdit }) {
  return (
    <AdminModal
      eyebrow="Detalhes do animal"
      title={pet.name}
      onClose={onClose}
      size="wide"
      footer={
        <>
          <button className="admin-button admin-button-secondary" type="button" onClick={onClose}>
            Fechar
          </button>
          <button className="admin-button admin-button-primary" type="button" onClick={onEdit}>
            <Pencil size={15} strokeWidth={1.8} aria-hidden="true" /> Editar informações
          </button>
        </>
      }
    >
      {pet.hidden && (
        <AdminNotice tone="warning">
          <EyeOff size={14} strokeWidth={1.8} aria-hidden="true" /> Este anúncio está oculto.
          {pet.hiddenReason ? ` Motivo: ${pet.hiddenReason}` : ''}
        </AdminNotice>
      )}

      <div className="admin-pet-details">
        <div className="admin-pet-gallery">
          <div className="admin-pet-gallery-main">
            {pet.image ? (
              <img src={pet.image} alt={pet.name} />
            ) : (
              <span aria-hidden="true">
                <PawPrint size={34} strokeWidth={1.6} />
              </span>
            )}
          </div>
          {pet.photos.length > 1 && (
            <div className="admin-pet-gallery-thumbs">
              {pet.photos.slice(0, 6).map((photo) => (
                <img src={photo} alt="" key={photo} />
              ))}
            </div>
          )}
        </div>

        <div className="admin-pet-summary">
          <div className="admin-pet-summary-top">
            <AdminBadge tone={pet.statusTone}>{pet.statusLabel}</AdminBadge>
            <AdminBadge tone={pet.hidden ? 'danger' : 'success'}>
              {pet.hidden ? 'Oculto' : 'Publicado'}
            </AdminBadge>
          </div>

          <dl className="admin-facts-grid">
            <div>
              <dt>Espécie</dt>
              <dd>{pet.species}</dd>
            </div>
            <div>
              <dt>Raça</dt>
              <dd>{pet.breed}</dd>
            </div>
            <div>
              <dt>Sexo</dt>
              <dd>{pet.sexLabel}</dd>
            </div>
            <div>
              <dt>Porte</dt>
              <dd>{pet.sizeLabel}</dd>
            </div>
            <div>
              <dt>Nascimento aproximado</dt>
              <dd>{formatAdminDate(pet.birthDate)}</dd>
            </div>
            <div>
              <dt>Cadastro</dt>
              <dd>{formatAdminDateTime(pet.createdAt)}</dd>
            </div>
          </dl>

          <p className="admin-cell-with-icon">
            <MapPin size={14} strokeWidth={1.8} aria-hidden="true" /> {pet.location}
          </p>

          <div className="admin-pet-owner">
            <span className="admin-avatar" aria-hidden="true">
              <UserRound size={17} strokeWidth={1.8} />
            </span>
            <span>
              <small>Responsável</small>
              <strong>{pet.owner?.name ?? 'Responsável'}</strong>
              <span>
                <Mail size={12} strokeWidth={1.8} aria-hidden="true" /> {pet.owner?.email || '—'}
              </span>
              <span>
                <Phone size={12} strokeWidth={1.8} aria-hidden="true" /> {pet.owner?.phone || '—'}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="admin-detail-block">
        <h3>Descrição</h3>
        <p>{pet.description || 'Nenhuma descrição informada.'}</p>
      </div>

      {pet.health.length > 0 && (
        <div className="admin-detail-block">
          <h3>Cuidados e saúde</h3>
          <div className="admin-chip-row">
            {pet.health.map((item) => (
              <span className="admin-chip" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {pet.sponsorshipEnabled && (
        <div className="admin-detail-block">
          <h3>
            <Heart size={15} strokeWidth={1.8} aria-hidden="true" /> Apadrinhamento
          </h3>
          <p>
            Aceita apadrinhamento. Chave Pix: <strong>{pet.pixKey || 'não informada'}</strong>
          </p>
        </div>
      )}

      {pet.hidden && (
        <div className="admin-detail-block">
          <h3>
            <ShieldCheck size={15} strokeWidth={1.8} aria-hidden="true" /> Moderação
          </h3>
          <p>
            Ocultado em {formatAdminDateTime(pet.hiddenAt)}.
            {pet.hiddenReason ? ` Motivo: ${pet.hiddenReason}` : ''}
          </p>
        </div>
      )}

      <p className="admin-detail-footnote">
        <Calendar size={13} strokeWidth={1.8} aria-hidden="true" /> Anúncio #{pet.id}
      </p>
    </AdminModal>
  );
}
