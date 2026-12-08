import { Link } from 'react-router';
import { ArrowRight, MapPin, PawPrint } from 'lucide-react';
import { EmptyState } from '../../../shared/components/common/EmptyState';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { listOrganizations } from '../services/ownersService';
import './Organizations.css';

export function Organizations() {
  const { data, loading, error } = useAsyncData(listOrganizations);
  const organizations = data ?? [];

  return (
    <main className="organizations-page">
      <header className="organizations-heading">
        <p className="section-eyebrow">Rede de cuidado</p>
        <h1>ONGs e instituições parceiras</h1>
        <p>
          Conheça as instituições que acolhem animais resgatados e acompanham cada adoção com
          responsabilidade.
        </p>
      </header>

      {loading && <Loading label="Carregando as instituições..." />}
      {error && (
        <ErrorMessage message="Não foi possível carregar as instituições. Tente novamente em instantes." />
      )}

      {!loading && !error && organizations.length === 0 && (
        <EmptyState>Ainda não há instituições cadastradas.</EmptyState>
      )}

      {!loading && !error && organizations.length > 0 && (
        <div className="organizations-grid">
          {organizations.map((organization) => (
            <article className="organization-card" key={organization.id}>
              {organization.image ? (
                <img
                  className="organization-photo"
                  src={organization.image}
                  alt={organization.name}
                />
              ) : (
                <div
                  className="organization-photo organization-photo-placeholder"
                  role="img"
                  aria-label={`Foto de ${organization.name} não disponível`}
                >
                  <PawPrint size={24} strokeWidth={1.75} aria-hidden="true" />
                </div>
              )}

              <div className="organization-body">
                <h2>{organization.name}</h2>
                <p className="organization-location">
                  <MapPin size={16} strokeWidth={1.75} aria-hidden="true" /> {organization.location}
                </p>
                <p className="organization-description">
                  {organization.about ||
                    'Instituição dedicada ao acolhimento e à adoção responsável de animais.'}
                </p>
                <Link className="organization-link" to={`/responsavel/${organization.id}`}>
                  Ver perfil <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
