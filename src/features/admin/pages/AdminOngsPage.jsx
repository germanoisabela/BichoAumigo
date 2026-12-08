import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  MapPin,
  PawPrint,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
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
import { VERIFICATION_FILTERS, VERIFICATION_STATUS } from '../constants/admin';
import { useAdminResource } from '../hooks/useAdminResource';
import { listAdminOwners, setOwnerVerification } from '../services/adminService';
import {
  describeAdminError,
  formatAdminDate,
  initialsFromName,
  normalizeAdminSearch,
} from '../utils/admin';
import './AdminPages.css';

const TYPE_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'JURIDICA', label: 'ONGs' },
  { value: 'INDIVIDUAL', label: 'Protetores' },
];

const ACTION_CONFIG = {
  verify: {
    eyebrow: 'Verificação',
    title: 'Verificar responsável',
    description:
      'Ao confirmar, o selo de verificação será exibido no perfil público e nos anúncios deste responsável.',
    confirmLabel: 'Verificar',
    tone: 'primary',
  },
  suspend: {
    eyebrow: 'Moderação',
    title: 'Suspender verificação',
    description:
      'A suspensão remove o selo público. Descreva o motivo para manter o histórico administrativo.',
    confirmLabel: 'Suspender',
    tone: 'danger',
  },
  reactivate: {
    eyebrow: 'Verificação',
    title: 'Reativar verificação',
    description: 'O selo de verificação voltará a ser exibido publicamente para este responsável.',
    confirmLabel: 'Reativar',
    tone: 'primary',
  },
};

export function AdminOngsPage() {
  const { data, loading, error, setData } = useAdminResource(listAdminOwners);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todas');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [modal, setModal] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const owners = useMemo(() => data ?? [], [data]);

  const statusCounts = useMemo(
    () => ({
      todas: owners.length,
      verificado: owners.filter((owner) => owner.status === 'verificado').length,
      pendente: owners.filter((owner) => owner.status === 'pendente').length,
      suspenso: owners.filter((owner) => owner.status === 'suspenso').length,
    }),
    [owners],
  );

  const filterOptions = VERIFICATION_FILTERS.map((filter) => ({
    ...filter,
    count: statusCounts[filter.value],
  }));

  const visibleOwners = useMemo(() => {
    const term = normalizeAdminSearch(search);

    return owners.filter((owner) => {
      const matchesSearch =
        !term ||
        [owner.name, owner.email, owner.document, owner.location].some((value) =>
          normalizeAdminSearch(value).includes(term),
        );
      const matchesStatus = statusFilter === 'todas' || owner.status === statusFilter;
      const matchesType = typeFilter === 'todos' || owner.accountType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [owners, search, statusFilter, typeFilter]);

  function openAction(owner, action) {
    setModal({ owners: [owner], action });
    setReason('');
    setActionError('');
    setNotice('');
  }

  function openBulkAction(action) {
    const selectedOwners = owners.filter((owner) => selectedIds.has(owner.id));
    if (selectedOwners.length === 0) return;

    setModal({ owners: selectedOwners, action });
    setReason('');
    setActionError('');
    setNotice('');
  }

  function toggleOwner(ownerId) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(ownerId)) next.delete(ownerId);
      else next.add(ownerId);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelectedIds((current) => {
      const next = new Set(current);
      const visibleIds = visibleOwners.map((owner) => owner.id);
      const allSelected =
        visibleIds.length > 0 && visibleIds.every((ownerId) => next.has(ownerId));

      for (const ownerId of visibleIds) {
        if (allSelected) next.delete(ownerId);
        else next.add(ownerId);
      }
      return next;
    });
  }

  async function confirmAction() {
    if (!modal) return;

    const nextStatus = modal.action === 'suspend' ? 'suspenso' : 'verificado';
    const trimmedReason = reason.trim();

    if (modal.action === 'suspend' && trimmedReason.length < 5) {
      setActionError('Descreva o motivo da suspensão com pelo menos 5 caracteres.');
      return;
    }

    setBusy(true);
    setActionError('');

    try {
      const results = await Promise.allSettled(
        modal.owners.map((owner) =>
          setOwnerVerification({
            ownerId: owner.id,
            status: nextStatus,
            reason: modal.action === 'suspend' ? trimmedReason : '',
          }),
        ),
      );
      const successfulIds = new Set(
        modal.owners
          .filter((_, index) => results[index].status === 'fulfilled')
          .map((owner) => owner.id),
      );

      if (successfulIds.size > 0) {
        setData((current) =>
          (current ?? []).map((owner) =>
            successfulIds.has(owner.id)
              ? {
                  ...owner,
                  status: nextStatus,
                  statusLabel: VERIFICATION_STATUS[nextStatus]?.label ?? nextStatus,
                  statusTone: VERIFICATION_STATUS[nextStatus]?.tone ?? 'neutral',
                  verificationReason: modal.action === 'suspend' ? trimmedReason : '',
                }
              : owner,
          ),
        );
        setSelectedIds((current) => {
          const next = new Set(current);
          for (const ownerId of successfulIds) next.delete(ownerId);
          return next;
        });
      }

      const failureCount = results.filter((result) => result.status === 'rejected').length;
      const successCount = successfulIds.size;

      if (successCount > 0) {
        setNotice(
          modal.action === 'suspend'
            ? `${successCount} responsável(is) suspenso(s) da verificação.`
            : `${successCount} responsável(is) verificado(s).`,
        );
      }

      if (failureCount > 0) {
        setActionError(
          `${failureCount} ação${failureCount === 1 ? '' : 'ões'} não pôde${failureCount === 1 ? '' : 'ram'} ser concluída${failureCount === 1 ? '' : 's'}. Tente novamente.`,
        );
        if (successCount === 0) return;
      }

      setModal(null);
    } catch (actionFailure) {
      setActionError(
        describeAdminError(actionFailure, 'Não foi possível atualizar a verificação.'),
      );
    } finally {
      setBusy(false);
    }
  }

  const modalConfig = modal ? ACTION_CONFIG[modal.action] : null;

  return (
    <main className="admin-page">
      <AdminPageHeader
        eyebrow="Rede de cuidado"
        title="ONGs e protetores"
        description="Verifique instituições e protetores, acompanhe pendências e suspenda perfis irregulares."
      />

      {notice && <AdminNotice>{notice}</AdminNotice>}

      {loading && <Loading label="Carregando ONGs e protetores..." />}
      {error && (
        <ErrorMessage message="Não foi possível carregar ONGs e protetores. Tente novamente." />
      )}

      {!loading && !error && (
        <>
          <div className="admin-toolbar">
            <AdminSearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nome, e-mail, documento ou cidade..."
              label="Buscar ONGs e protetores"
            />
            <div className="admin-toolbar-row">
              <AdminFilterTabs
                label="Filtrar por status de verificação"
                options={filterOptions}
                value={statusFilter}
                onChange={setStatusFilter}
              />
              <AdminFilterTabs
                label="Filtrar por tipo de responsável"
                options={TYPE_FILTERS}
                value={typeFilter}
                onChange={setTypeFilter}
              />
            </div>
          </div>

          <div className="admin-list-meta">
            <span>
              {visibleOwners.length} de {owners.length} responsáveis
            </span>
            <span>
              {statusCounts.pendente} pendente{statusCounts.pendente === 1 ? '' : 's'} ·{' '}
              {statusCounts.verificado} verificado{statusCounts.verificado === 1 ? '' : 's'}
            </span>
          </div>

          {selectedIds.size > 0 && (
            <div className="admin-selection-bar" role="toolbar" aria-label="Ações em lote">
              <strong>
                {selectedIds.size} selecionado{selectedIds.size === 1 ? '' : 's'}
              </strong>
              <div>
                <button
                  className="admin-button admin-button-primary"
                  type="button"
                  onClick={() => openBulkAction('verify')}
                >
                  <CheckCircle2 size={15} strokeWidth={1.8} aria-hidden="true" />
                  Verificar selecionados
                </button>
                <button
                  className="admin-button admin-button-danger"
                  type="button"
                  onClick={() => openBulkAction('suspend')}
                >
                  <Ban size={15} strokeWidth={1.8} aria-hidden="true" />
                  Suspender selecionados
                </button>
                <button
                  className="admin-button admin-button-secondary"
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                >
                  Limpar seleção
                </button>
              </div>
            </div>
          )}

          {visibleOwners.length > 0 ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="admin-checkbox-column">
                      <input
                        className="admin-table-checkbox"
                        type="checkbox"
                        aria-label="Selecionar responsáveis visíveis"
                        checked={
                          visibleOwners.length > 0 &&
                          visibleOwners.every((owner) => selectedIds.has(owner.id))
                        }
                        ref={(element) => {
                          if (element) {
                            element.indeterminate =
                              visibleOwners.some((owner) => selectedIds.has(owner.id)) &&
                              !visibleOwners.every((owner) => selectedIds.has(owner.id));
                          }
                        }}
                        onChange={toggleAllVisible}
                      />
                    </th>
                    <th>Responsável</th>
                    <th>Tipo</th>
                    <th>Verificação</th>
                    <th>Localização</th>
                    <th>Pets</th>
                    <th>Contato</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {visibleOwners.map((owner) => (
                    <tr key={owner.id}>
                      <td className="admin-checkbox-column">
                        <input
                          className="admin-table-checkbox"
                          type="checkbox"
                          aria-label={`Selecionar ${owner.name}`}
                          checked={selectedIds.has(owner.id)}
                          onChange={() => toggleOwner(owner.id)}
                        />
                      </td>
                      <td>
                        <div className="admin-entity-cell">
                          <span className="admin-avatar" aria-hidden="true">
                            {owner.image ? (
                              <img src={owner.image} alt="" />
                            ) : (
                              initialsFromName(owner.name)
                            )}
                          </span>
                          <span className="admin-entity-copy">
                            <strong>{owner.name}</strong>
                            <small>{owner.email}</small>
                            <small>Desde {formatAdminDate(owner.createdAt)}</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <AdminBadge tone={owner.accountType === 'JURIDICA' ? 'info' : 'neutral'}>
                          {owner.type}
                        </AdminBadge>
                      </td>
                      <td>
                        <AdminBadge tone={owner.statusTone}>{owner.statusLabel}</AdminBadge>
                        {owner.status === 'suspenso' && owner.verificationReason && (
                          <small className="admin-cell-note">{owner.verificationReason}</small>
                        )}
                      </td>
                      <td>
                        <span className="admin-cell-with-icon">
                          <MapPin size={14} strokeWidth={1.8} aria-hidden="true" />
                          {owner.location}
                        </span>
                      </td>
                      <td>
                        <span className="admin-cell-with-icon">
                          <PawPrint size={14} strokeWidth={1.8} aria-hidden="true" />
                          {owner.petCount}
                        </span>
                      </td>
                      <td>
                        <div className="admin-table-contact">
                          <span>{owner.phone || 'Telefone não informado'}</span>
                          <small>{owner.document || 'Documento não informado'}</small>
                        </div>
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          {owner.status !== 'verificado' && (
                            <button
                              className="admin-icon-button"
                              type="button"
                              title="Verificar"
                              aria-label={`Verificar ${owner.name}`}
                              onClick={() => openAction(owner, 'verify')}
                            >
                              <CheckCircle2 size={16} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                          )}
                          {owner.status === 'suspenso' ? (
                            <button
                              className="admin-icon-button"
                              type="button"
                              title="Reativar verificação"
                              aria-label={`Reativar verificação de ${owner.name}`}
                              onClick={() => openAction(owner, 'reactivate')}
                            >
                              <RefreshCw size={16} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              className="admin-icon-button is-danger"
                              type="button"
                              title="Suspender"
                              aria-label={`Suspender ${owner.name}`}
                              onClick={() => openAction(owner, 'suspend')}
                            >
                              <Ban size={16} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                          )}
                          <Link
                            className="admin-icon-button"
                            to={`/responsavel/${owner.id}`}
                            title="Ver perfil público"
                            aria-label={`Ver perfil público de ${owner.name}`}
                          >
                            <ExternalLink size={16} strokeWidth={1.8} aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <AdminEmptyState title="Nenhum responsável encontrado">
              Ajuste a busca ou os filtros para encontrar ONGs e protetores.
            </AdminEmptyState>
          )}
        </>
      )}

      {modal && modalConfig && (
        <AdminConfirmModal
          eyebrow={modalConfig.eyebrow}
          title={
            modal.owners.length > 1
              ? `${modalConfig.title} em lote`
              : modalConfig.title
          }
          description={
            modal.owners.length > 1
              ? `Esta ação será aplicada a ${modal.owners.length} responsáveis selecionados.`
              : modalConfig.description
          }
          confirmLabel={
            modal.owners.length > 1
              ? `${modalConfig.confirmLabel} ${modal.owners.length}`
              : modalConfig.confirmLabel
          }
          tone={modalConfig.tone}
          onConfirm={confirmAction}
          onClose={() => setModal(null)}
          busy={busy}
          error={actionError}
        >
          {modal.owners.length === 1 ? (
            <div className="admin-modal-entity">
              <span className="admin-avatar" aria-hidden="true">
                {modal.owners[0].image ? (
                  <img src={modal.owners[0].image} alt="" />
                ) : (
                  initialsFromName(modal.owners[0].name)
                )}
              </span>
              <span>
                <strong>{modal.owners[0].name}</strong>
                <small>
                  {modal.owners[0].type} · {modal.owners[0].email}
                </small>
              </span>
            </div>
          ) : (
            <div className="admin-modal-selection">
              <strong>{modal.owners.length} responsáveis selecionados</strong>
              <small>
                {modal.owners
                  .slice(0, 3)
                  .map((owner) => owner.name)
                  .join(', ')}
                {modal.owners.length > 3
                  ? ` e outros ${modal.owners.length - 3}`
                  : ''}
              </small>
            </div>
          )}

          {modal.action === 'suspend' && (
            <label className="admin-field">
              Motivo da suspensão
              <textarea
                autoFocus
                rows={3}
                maxLength={500}
                value={reason}
                placeholder="Ex.: documentos não conferem com o cadastro."
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          )}

          {modal.action === 'verify' && (
            <p className="admin-modal-hint">
              <ShieldCheck size={15} strokeWidth={1.8} aria-hidden="true" /> Confirme os dados
              públicos antes de conceder o selo.
            </p>
          )}
        </AdminConfirmModal>
      )}
    </main>
  );
}
