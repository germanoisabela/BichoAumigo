import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  Calendar,
  Heart,
  PawPrint,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AdminBadge,
  AdminEmptyState,
  AdminPageHeader,
  AdminStatCard,
} from '../components/AdminUI';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { useAdminResource } from '../hooks/useAdminResource';
import { getAdminDashboardData } from '../services/adminService';
import { formatAdminDate } from '../utils/admin';
import './AdminPages.css';

export function AdminDashboard() {
  const { data, loading, error, reload } = useAdminResource(getAdminDashboardData);

  return (
    <main className="admin-dashboard">
      <AdminPageHeader
        eyebrow="Painel administrativo"
        title="Visão geral"
        description="Acompanhe os números da plataforma e o que precisa de atenção agora."
        actions={
          <button className="admin-button admin-button-secondary" type="button" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" /> Atualizar
          </button>
        }
      />

      {loading && <Loading label="Carregando os indicadores..." />}
      {error && (
        <ErrorMessage message="Não foi possível carregar os indicadores. Tente novamente em instantes." />
      )}

      {!loading && !error && data && (
        <>
          <section className="admin-kpi-grid" aria-label="Indicadores rápidos">
            <AdminStatCard
              icon={PawPrint}
              label="Animais cadastrados"
              value={data.pets.total}
              hint={`${data.pets.available} disponíveis · ${data.pets.recovering} em recuperação · ${data.pets.adopted} adotados`}
            />

            <AdminStatCard
              icon={Building2}
              label="ONGs e protetores"
              value={data.owners.total}
              hint={`${data.owners.ongs} ONGs · ${data.owners.protectors} protetores`}
              tone="teal"
              badge={
                data.owners.pending > 0 ? (
                  <AdminBadge tone="warning">
                    {data.owners.pending} ONG{data.owners.pending === 1 ? '' : 's'} pendente
                    {data.owners.pending === 1 ? '' : 's'}
                  </AdminBadge>
                ) : null
              }
            />

            <AdminStatCard
              icon={Users}
              label="Usuários cadastrados"
              value={data.users.total}
              hint={`${data.users.admins} administrador${data.users.admins === 1 ? '' : 'es'} ativo${data.users.admins === 1 ? '' : 's'}`}
              tone="blue"
            />

            <AdminStatCard
              icon={Heart}
              label="Apadrinhamentos"
              value={data.sponsorships.total}
              hint="Apoios registrados na plataforma"
              tone="rose"
            />
          </section>

          <div className="admin-dashboard-grid">
            <section
              className="admin-card admin-activity-card"
              aria-labelledby="admin-recent-title"
            >
              <div className="admin-card-heading">
                <div>
                  <p className="admin-eyebrow">Atividade recente</p>
                  <h2 id="admin-recent-title">Últimos animais cadastrados</h2>
                </div>
                <Link className="admin-card-link" to="/admin/pets">
                  Ver todos <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>

              {data.recentPets.length > 0 ? (
                <div className="admin-activity-list">
                  {data.recentPets.map((pet) => (
                    <Link className="admin-activity-item" key={pet.id} to="/admin/pets">
                      <span className="admin-activity-icon" aria-hidden="true">
                        <PawPrint size={17} strokeWidth={1.8} />
                      </span>
                      <span className="admin-activity-copy">
                        <strong>{pet.name}</strong>
                        <small>
                          {pet.ownerName} · {formatAdminDate(pet.createdAt)}
                        </small>
                      </span>
                      <AdminBadge tone={pet.hidden ? 'danger' : pet.statusTone}>
                        {pet.hidden ? 'Oculto' : pet.statusLabel}
                      </AdminBadge>
                    </Link>
                  ))}
                </div>
              ) : (
                <AdminEmptyState title="Nenhum animal cadastrado">
                  Os novos anúncios aparecerão aqui.
                </AdminEmptyState>
              )}
            </section>

            <section
              className="admin-card admin-pending-card"
              aria-labelledby="admin-pending-title"
            >
              <div className="admin-card-heading">
                <div>
                  <p className="admin-eyebrow">Ações pendentes</p>
                  <h2 id="admin-pending-title">ONGs aguardando análise</h2>
                </div>
                <Link className="admin-card-link" to="/admin/ongs">
                  Analisar <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>

              {data.pendingOwners.length > 0 ? (
                <div className="admin-pending-list">
                  {data.pendingOwners.map((owner) => (
                    <Link className="admin-pending-item" key={owner.id} to="/admin/ongs">
                      <span className="admin-pending-icon" aria-hidden="true">
                        <ShieldCheck size={16} strokeWidth={1.8} />
                      </span>
                      <span>
                        <strong>{owner.name}</strong>
                        <small>{owner.email}</small>
                        <small>
                          <Calendar size={11} strokeWidth={1.8} aria-hidden="true" />{' '}
                          {formatAdminDate(owner.createdAt)}
                        </small>
                      </span>
                      <AdminBadge tone="warning">Pendente</AdminBadge>
                    </Link>
                  ))}
                </div>
              ) : (
                <AdminEmptyState title="Tudo em dia">
                  Nenhuma ONG está aguardando verificação.
                </AdminEmptyState>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
