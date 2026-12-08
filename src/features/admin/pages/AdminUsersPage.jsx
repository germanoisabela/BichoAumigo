import { useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck, ShieldOff, UserCheck, UserX } from 'lucide-react';
import {
  AdminBadge,
  AdminConfirmModal,
  AdminEmptyState,
  AdminFilterTabs,
  AdminNotice,
  AdminPageHeader,
  AdminSearchField,
} from '../components/AdminUI';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { VERIFICATION_STATUS } from '../constants/admin';
import { useAdminResource } from '../hooks/useAdminResource';
import { useAuth } from '../../auth/hooks/useAuth';
import { listAdminUsers, setUserActive, setUserRole } from '../services/adminService';
import {
  describeAdminError,
  formatAdminDate,
  initialsFromName,
  normalizeAdminSearch,
} from '../utils/admin';
import './AdminPages.css';

const ROLE_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'admin', label: 'Administradores' },
  { value: 'usuario', label: 'Usuários' },
];

const STATUS_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'ativos', label: 'Ativos' },
  { value: 'inativos', label: 'Inativos' },
];

const ACTION_CONFIG = {
  promote: {
    eyebrow: 'Permissões',
    title: 'Promover a administrador',
    description:
      'O usuário terá acesso ao painel administrativo e poderá moderar anúncios, ONGs e outros usuários.',
    confirmLabel: 'Promover',
    tone: 'primary',
  },
  demote: {
    eyebrow: 'Permissões',
    title: 'Remover acesso de administrador',
    description:
      'O usuário voltará a ter acesso apenas às áreas comuns da plataforma. Esta ação pode ser revertida depois.',
    confirmLabel: 'Remover acesso',
    tone: 'danger',
  },
  activate: {
    eyebrow: 'Conta',
    title: 'Reativar conta',
    description: 'O usuário voltará a conseguir entrar e usar a plataforma normalmente.',
    confirmLabel: 'Reativar',
    tone: 'primary',
  },
  deactivate: {
    eyebrow: 'Conta',
    title: 'Desativar conta',
    description:
      'O usuário perderá o acesso à conta, mas os dados continuam preservados. A conta pode ser reativada depois.',
    confirmLabel: 'Desativar',
    tone: 'danger',
  },
};

export function AdminUsersPage() {
  const { currentUser } = useAuth();
  const { data, loading, error, reload, setData } = useAdminResource(listAdminUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const users = useMemo(() => data ?? [], [data]);

  const roleCounts = useMemo(
    () => ({
      todos: users.length,
      admin: users.filter((user) => user.role === 'admin').length,
      usuario: users.filter((user) => user.role !== 'admin').length,
    }),
    [users],
  );

  const statusCounts = useMemo(
    () => ({
      todos: users.length,
      ativos: users.filter((user) => user.active).length,
      inativos: users.filter((user) => !user.active).length,
    }),
    [users],
  );

  const visibleUsers = useMemo(() => {
    const term = normalizeAdminSearch(search);

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        [user.name, user.email, user.document].some((value) =>
          normalizeAdminSearch(value).includes(term),
        );
      const matchesRole =
        roleFilter === 'todos' ||
        (roleFilter === 'admin' ? user.role === 'admin' : user.role !== 'admin');
      const matchesStatus =
        statusFilter === 'todos' || (statusFilter === 'ativos' ? user.active : !user.active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  function patchUser(userId, patch) {
    setData((current) =>
      current
        ? current.map((user) => (user.id === userId ? { ...user, ...patch } : user))
        : current,
    );
  }

  function openAction(user, action) {
    setModal({ user, action });
    setActionError('');
    setNotice('');
  }

  async function confirmAction() {
    if (!modal) return;

    const { user, action } = modal;
    setBusy(true);
    setActionError('');

    try {
      if (action === 'promote' || action === 'demote') {
        const nextRole = action === 'promote' ? 'admin' : 'usuario';

        await setUserRole({ userId: user.id, role: nextRole });

        patchUser(user.id, {
          role: nextRole,
          roleLabel: nextRole === 'admin' ? 'Admin' : 'Usuário',
        });

        setNotice(
          action === 'promote'
            ? `${user.name} agora é administrador(a).`
            : `${user.name} não é mais administrador(a).`,
        );
      } else {
        const nextActive = action === 'activate';

        await setUserActive({ userId: user.id, active: nextActive });

        patchUser(user.id, { active: nextActive });

        setNotice(
          nextActive ? `${user.name} teve a conta reativada.` : `${user.name} foi desativado(a).`,
        );
      }

      setModal(null);
    } catch (failure) {
      setActionError(describeAdminError(failure, 'Não foi possível concluir a ação.'));
    } finally {
      setBusy(false);
    }
  }

  const modalConfig = modal ? ACTION_CONFIG[modal.action] : null;
  const isSelf = (user) => currentUser?.id === user.id;

  return (
    <main className="admin-page">
      <AdminPageHeader
        eyebrow="Contas da plataforma"
        title="Usuários"
        description="Consulte contas cadastradas, acompanhe o status e gerencie quem pode acessar o painel administrativo."
        actions={
          <button className="admin-button admin-button-secondary" type="button" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" /> Atualizar
          </button>
        }
      />

      {notice && <AdminNotice>{notice}</AdminNotice>}

      {loading && <Loading label="Carregando usuários..." />}
      {error && <ErrorMessage message="Não foi possível carregar os usuários. Tente novamente." />}

      {!loading && !error && (
        <>
          <div className="admin-toolbar">
            <AdminSearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nome, e-mail ou documento..."
              label="Buscar usuários"
            />

            <div className="admin-toolbar-row">
              <AdminFilterTabs
                label="Filtrar por tipo de conta"
                options={ROLE_FILTERS.map((filter) => ({
                  ...filter,
                  count: roleCounts[filter.value],
                }))}
                value={roleFilter}
                onChange={setRoleFilter}
              />
              <AdminFilterTabs
                label="Filtrar por status da conta"
                options={STATUS_FILTERS.map((filter) => ({
                  ...filter,
                  count: statusCounts[filter.value],
                }))}
                value={statusFilter}
                onChange={setStatusFilter}
              />
            </div>
          </div>

          <div className="admin-list-meta">
            <span>
              {visibleUsers.length} de {users.length} usuários
            </span>
            <span>
              {roleCounts.admin} administrador{roleCounts.admin === 1 ? '' : 'es'} ·{' '}
              {statusCounts.inativos} inativo{statusCounts.inativos === 1 ? '' : 's'}
            </span>
          </div>

          {visibleUsers.length > 0 ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>Tipo de conta</th>
                    <th>Status</th>
                    <th>Cadastro</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((user) => {
                    const self = isSelf(user);
                    const verification = VERIFICATION_STATUS[user.verificationStatus];

                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="admin-entity-cell">
                            <span className="admin-avatar" aria-hidden="true">
                              {user.image ? (
                                <img src={user.image} alt="" />
                              ) : (
                                initialsFromName(user.name)
                              )}
                            </span>
                            <span className="admin-entity-copy">
                              <strong>
                                {user.name}
                                {self && <span className="admin-self-badge">Você</span>}
                              </strong>
                              <small>{user.email}</small>
                              <small>{user.phone || 'Telefone não informado'}</small>
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-badge-stack">
                            <AdminBadge tone={user.accountType === 'JURIDICA' ? 'info' : 'neutral'}>
                              {user.accountTypeLabel}
                            </AdminBadge>
                            {user.role === 'admin' && <AdminBadge tone="warning">Admin</AdminBadge>}
                            {user.accountType === 'JURIDICA' && (
                              <AdminBadge tone={verification?.tone ?? 'neutral'}>
                                {verification?.label ?? user.verificationStatus}
                              </AdminBadge>
                            )}
                          </div>
                        </td>
                        <td>
                          <AdminBadge tone={user.active ? 'success' : 'danger'}>
                            {user.active ? 'Ativo' : 'Inativo'}
                          </AdminBadge>
                        </td>
                        <td>{formatAdminDate(user.createdAt)}</td>
                        <td>
                          <div className="admin-table-actions">
                            {user.role === 'admin' ? (
                              <button
                                className="admin-icon-button is-danger"
                                type="button"
                                title={
                                  self
                                    ? 'Você não pode remover o seu próprio acesso'
                                    : 'Remover acesso de administrador'
                                }
                                aria-label={`Remover acesso de administrador de ${user.name}`}
                                disabled={self}
                                onClick={() => openAction(user, 'demote')}
                              >
                                <ShieldOff size={16} strokeWidth={1.8} aria-hidden="true" />
                              </button>
                            ) : (
                              <button
                                className="admin-icon-button"
                                type="button"
                                title="Promover a administrador"
                                aria-label={`Promover ${user.name} a administrador`}
                                onClick={() => openAction(user, 'promote')}
                              >
                                <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" />
                              </button>
                            )}

                            {user.active ? (
                              <button
                                className="admin-icon-button is-danger"
                                type="button"
                                title={
                                  self
                                    ? 'Você não pode desativar a sua própria conta'
                                    : 'Desativar conta'
                                }
                                aria-label={`Desativar conta de ${user.name}`}
                                disabled={self}
                                onClick={() => openAction(user, 'deactivate')}
                              >
                                <UserX size={16} strokeWidth={1.8} aria-hidden="true" />
                              </button>
                            ) : (
                              <button
                                className="admin-icon-button"
                                type="button"
                                title="Reativar conta"
                                aria-label={`Reativar conta de ${user.name}`}
                                onClick={() => openAction(user, 'activate')}
                              >
                                <UserCheck size={16} strokeWidth={1.8} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <AdminEmptyState title="Nenhum usuário encontrado">
              Ajuste a busca ou os filtros para encontrar contas.
            </AdminEmptyState>
          )}
        </>
      )}

      {modal && modalConfig && (
        <AdminConfirmModal
          eyebrow={modalConfig.eyebrow}
          title={modalConfig.title}
          description={modalConfig.description}
          confirmLabel={modalConfig.confirmLabel}
          tone={modalConfig.tone}
          onConfirm={confirmAction}
          onClose={() => setModal(null)}
          busy={busy}
          error={actionError}
        >
          <div className="admin-modal-entity">
            <span className="admin-avatar" aria-hidden="true">
              {modal.user.image ? (
                <img src={modal.user.image} alt="" />
              ) : (
                initialsFromName(modal.user.name)
              )}
            </span>
            <span>
              <strong>{modal.user.name}</strong>
              <small>
                {modal.user.accountTypeLabel} · {modal.user.email}
              </small>
            </span>
          </div>

          {isSelf(modal.user) && modal.action === 'demote' && (
            <p className="admin-modal-hint">
              <ShieldCheck size={15} strokeWidth={1.8} aria-hidden="true" /> Você não pode remover o
              seu próprio acesso de administrador.
            </p>
          )}
        </AdminConfirmModal>
      )}
    </main>
  );
}
