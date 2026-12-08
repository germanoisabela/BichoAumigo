import { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, PawPrint, Pencil, RefreshCw } from 'lucide-react';
import {
  AdminBadge,
  AdminConfirmModal,
  AdminEmptyState,
  AdminFilterTabs,
  AdminNotice,
  AdminPageHeader,
  AdminSearchField,
} from '../components/AdminUI';
import { AdminPetDetailsModal } from '../components/AdminPetDetailsModal';
import { AdminPetEditModal } from '../components/AdminPetEditModal';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { ADMIN_PET_STATUS, ADMIN_PET_STATUS_OPTIONS } from '../constants/admin';
import { useAdminResource } from '../hooks/useAdminResource';
import {
  listAdminCatalog,
  listAdminPets,
  setPetHidden,
  updateAdminPet,
} from '../services/adminService';
import { describeAdminError, formatAdminDate, normalizeAdminSearch } from '../utils/admin';
import './AdminPages.css';

async function loadPetsData() {
  const [pets, catalog] = await Promise.all([listAdminPets(), listAdminCatalog()]);
  return { pets, species: catalog.species };
}

const STATUS_FILTERS = [
  { value: 'todos', label: 'Todos' },
  ...ADMIN_PET_STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
];

const VISIBILITY_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'publicados', label: 'Publicados' },
  { value: 'ocultos', label: 'Ocultos' },
];

export function AdminPetsPage() {
  const { data, loading, error, reload, setData } = useAdminResource(loadPetsData);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [speciesFilter, setSpeciesFilter] = useState('todas');
  const [ownerFilter, setOwnerFilter] = useState('todos');
  const [visibilityFilter, setVisibilityFilter] = useState('todos');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkStatus, setBulkStatus] = useState(ADMIN_PET_STATUS_OPTIONS[0].value);
  const [bulkAction, setBulkAction] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [detailsPet, setDetailsPet] = useState(null);
  const [editPet, setEditPet] = useState(null);
  const [hideTarget, setHideTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [busyPetId, setBusyPetId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [editError, setEditError] = useState('');
  const [notice, setNotice] = useState('');

  const pets = useMemo(() => data?.pets ?? [], [data]);
  const species = useMemo(() => data?.species ?? [], [data]);

  const owners = useMemo(() => {
    const map = new Map();

    for (const pet of pets) {
      if (pet.owner && !map.has(pet.owner.id)) map.set(pet.owner.id, pet.owner);
    }

    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [pets]);

  const statusCounts = useMemo(
    () => ({
      todos: pets.length,
      DISPONIVEL: pets.filter((pet) => pet.statusDb === 'DISPONIVEL').length,
      EM_RECUPERACAO: pets.filter((pet) => pet.statusDb === 'EM_RECUPERACAO').length,
      ADOTADO: pets.filter((pet) => pet.statusDb === 'ADOTADO').length,
    }),
    [pets],
  );

  const statusOptions = STATUS_FILTERS.map((filter) => ({
    ...filter,
    count: statusCounts[filter.value],
  }));

  const visiblePets = useMemo(() => {
    const term = normalizeAdminSearch(search);

    return pets.filter((pet) => {
      const matchesSearch =
        !term ||
        [pet.name, pet.species, pet.breed, pet.owner?.name, pet.location].some((value) =>
          normalizeAdminSearch(value).includes(term),
        );
      const matchesStatus = statusFilter === 'todos' || pet.statusDb === statusFilter;
      const matchesSpecies =
        speciesFilter === 'todas' || String(pet.speciesId) === String(speciesFilter);
      const matchesOwner = ownerFilter === 'todos' || String(pet.ownerId) === String(ownerFilter);
      const matchesVisibility =
        visibilityFilter === 'todos' || (visibilityFilter === 'ocultos' ? pet.hidden : !pet.hidden);

      return matchesSearch && matchesStatus && matchesSpecies && matchesOwner && matchesVisibility;
    });
  }, [pets, search, statusFilter, speciesFilter, ownerFilter, visibilityFilter]);

  const selectedPets = useMemo(
    () => pets.filter((pet) => selectedIds.has(pet.id)),
    [pets, selectedIds],
  );

  function patchPet(petId, patch) {
    setData((current) =>
      current
        ? {
            ...current,
            pets: current.pets.map((pet) => (pet.id === petId ? { ...pet, ...patch } : pet)),
          }
        : current,
    );
  }

  function togglePet(petId) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(petId)) next.delete(petId);
      else next.add(petId);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelectedIds((current) => {
      const next = new Set(current);
      const visibleIds = visiblePets.map((pet) => pet.id);
      const allSelected = visibleIds.length > 0 && visibleIds.every((petId) => next.has(petId));

      for (const petId of visibleIds) {
        if (allSelected) next.delete(petId);
        else next.add(petId);
      }
      return next;
    });
  }

  function openBulkAction(action) {
    if (selectedPets.length === 0) return;
    setBulkAction(action);
    setReason('');
    setActionError('');
    setNotice('');
  }

  async function confirmBulkAction() {
    if (!bulkAction || selectedPets.length === 0) return;

    const trimmedReason = reason.trim();
    if (bulkAction.type === 'hide' && trimmedReason.length < 5) {
      setActionError('Descreva o motivo da ocultação com pelo menos 5 caracteres.');
      return;
    }

    setBulkBusy(true);
    setActionError('');
    const hiddenAt = new Date().toISOString();
    const results = await Promise.allSettled(
      selectedPets.map((pet) => {
        if (bulkAction.type === 'status') {
          return updateAdminPet({
            petId: pet.id,
            values: { status_pet: bulkAction.status },
          });
        }

        const hidden = bulkAction.type === 'hide';
        return setPetHidden({
          petId: pet.id,
          hidden,
          reason: hidden ? trimmedReason : '',
        });
      }),
    );

    const successfulPets = selectedPets.filter((_, index) => results[index].status === 'fulfilled');
    const successfulIds = new Set(successfulPets.map((pet) => pet.id));

    if (successfulPets.length > 0) {
      setData((current) => {
        if (!current) return current;

        return {
          ...current,
          pets: current.pets.map((pet) => {
            if (!successfulIds.has(pet.id)) return pet;

            if (bulkAction.type === 'status') {
              const status = ADMIN_PET_STATUS[bulkAction.status];
              return {
                ...pet,
                statusDb: bulkAction.status,
                statusLabel: status?.label ?? bulkAction.status,
                statusTone: status?.tone ?? 'neutral',
              };
            }

            const hidden = bulkAction.type === 'hide';
            return {
              ...pet,
              hidden,
              hiddenAt: hidden ? hiddenAt : null,
              hiddenReason: hidden ? trimmedReason : '',
            };
          }),
        };
      });
      setSelectedIds((current) => {
        const next = new Set(current);
        for (const petId of successfulIds) next.delete(petId);
        return next;
      });
    }

    const failureCount = results.length - successfulPets.length;
    if (successfulPets.length > 0) {
      setNotice(
        bulkAction.type === 'status'
          ? `Status atualizado para ${successfulPets.length} animal(is).`
          : `${successfulPets.length} anúncio(s) ${bulkAction.type === 'hide' ? 'ocultado(s)' : 'reexibido(s)'}.`,
      );
    }
    if (failureCount > 0) {
      const firstFailure = results.find((result) => result.status === 'rejected');
      setActionError(
        `${failureCount} anúncio(s) não puderam ser atualizados. ${describeAdminError(firstFailure.reason, 'Tente novamente.')}`,
      );
      if (successfulPets.length === 0) {
        setBulkBusy(false);
        return;
      }
    }

    setBulkAction(null);
    setBulkBusy(false);
  }

  async function changeStatus(pet, nextStatus) {
    if (nextStatus === pet.statusDb) return;

    const statusConfig = ADMIN_PET_STATUS[nextStatus];
    setBusyPetId(pet.id);
    setActionError('');
    setNotice('');

    try {
      await updateAdminPet({ petId: pet.id, values: { status_pet: nextStatus } });
      patchPet(pet.id, {
        statusDb: nextStatus,
        statusLabel: statusConfig?.label ?? nextStatus,
        statusTone: statusConfig?.tone ?? 'neutral',
      });
      setNotice(`Status de ${pet.name} atualizado para “${statusConfig?.label ?? nextStatus}”.`);
    } catch (failure) {
      setActionError(describeAdminError(failure, 'Não foi possível alterar o status do animal.'));
    } finally {
      setBusyPetId(null);
    }
  }

  function openModeration(pet) {
    setHideTarget({ pet, hidden: !pet.hidden });
    setReason('');
    setActionError('');
    setNotice('');
  }

  async function confirmModeration() {
    if (!hideTarget) return;

    const { pet, hidden } = hideTarget;
    const trimmedReason = reason.trim();

    if (hidden && trimmedReason.length < 5) {
      setActionError('Descreva o motivo da ocultação com pelo menos 5 caracteres.');
      return;
    }

    setBusyPetId(pet.id);
    setActionError('');

    try {
      await setPetHidden({ petId: pet.id, hidden, reason: hidden ? trimmedReason : '' });
      patchPet(pet.id, {
        hidden,
        hiddenAt: hidden ? new Date().toISOString() : null,
        hiddenReason: hidden ? trimmedReason : '',
      });
      setNotice(
        hidden
          ? `O anúncio de ${pet.name} foi ocultado do site.`
          : `O anúncio de ${pet.name} voltou a ser exibido.`,
      );
      setHideTarget(null);
    } catch (failure) {
      setActionError(describeAdminError(failure, 'Não foi possível moderar este anúncio.'));
    } finally {
      setBusyPetId(null);
    }
  }

  async function saveEdit(payload) {
    if (!editPet) return;

    setSaving(true);
    setEditError('');

    try {
      await updateAdminPet({ petId: editPet.id, values: payload });
      setNotice(`Anúncio de ${editPet.name} atualizado.`);
      setEditPet(null);
      reload();
    } catch (failure) {
      setEditError(describeAdminError(failure, 'Não foi possível salvar as alterações.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-page">
      <AdminPageHeader
        eyebrow="Moderação de anúncios"
        title="Animais"
        description="Revise todos os anúncios, ajuste informações, acompanhe o status e oculte publicações irregulares."
        actions={
          <button className="admin-button admin-button-secondary" type="button" onClick={reload}>
            <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" /> Atualizar
          </button>
        }
      />

      {notice && <AdminNotice>{notice}</AdminNotice>}
      {actionError && !hideTarget && !bulkAction && (
        <AdminNotice tone="error">{actionError}</AdminNotice>
      )}

      {loading && <Loading label="Carregando os animais..." />}
      {error && <ErrorMessage message="Não foi possível carregar os animais. Tente novamente." />}

      {!loading && !error && (
        <>
          <div className="admin-toolbar">
            <AdminSearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar por animal, responsável, raça ou cidade..."
              label="Buscar animais"
            />

            <div className="admin-toolbar-row">
              <AdminFilterTabs
                label="Filtrar por status do animal"
                options={statusOptions}
                value={statusFilter}
                onChange={setStatusFilter}
              />
              <AdminFilterTabs
                label="Filtrar por visibilidade"
                options={VISIBILITY_FILTERS}
                value={visibilityFilter}
                onChange={setVisibilityFilter}
              />
            </div>

            <div className="admin-toolbar-selects">
              <label className="admin-select-field">
                Espécie
                <select
                  value={speciesFilter}
                  onChange={(event) => setSpeciesFilter(event.target.value)}
                >
                  <option value="todas">Todas as espécies</option>
                  {species.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-select-field">
                Responsável
                <select
                  value={ownerFilter}
                  onChange={(event) => setOwnerFilter(event.target.value)}
                >
                  <option value="todos">Todos os responsáveis</option>
                  {owners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="admin-list-meta">
            <span>
              {visiblePets.length} de {pets.length} animais
            </span>
            <span>
              {pets.filter((pet) => pet.hidden).length} oculto
              {pets.filter((pet) => pet.hidden).length === 1 ? '' : 's'}
            </span>
          </div>

          {selectedPets.length > 0 && (
            <div className="admin-selection-bar" role="toolbar" aria-label="Ações em lote">
              <strong>
                {selectedPets.length} selecionado{selectedPets.length === 1 ? '' : 's'}
              </strong>
              <div>
                <label className="admin-bulk-status">
                  Status
                  <select
                    value={bulkStatus}
                    onChange={(event) => setBulkStatus(event.target.value)}
                  >
                    {ADMIN_PET_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="admin-button admin-button-primary"
                  type="button"
                  onClick={() => openBulkAction({ type: 'status', status: bulkStatus })}
                >
                  <Check size={15} strokeWidth={1.8} aria-hidden="true" />
                  Aplicar status
                </button>
                <button
                  className="admin-button admin-button-danger"
                  type="button"
                  onClick={() => openBulkAction({ type: 'hide' })}
                >
                  <EyeOff size={15} strokeWidth={1.8} aria-hidden="true" />
                  Ocultar
                </button>
                <button
                  className="admin-button admin-button-secondary"
                  type="button"
                  onClick={() => openBulkAction({ type: 'show' })}
                >
                  <Eye size={15} strokeWidth={1.8} aria-hidden="true" />
                  Reexibir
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

          {visiblePets.length > 0 ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="admin-checkbox-column">
                      <input
                        className="admin-table-checkbox"
                        type="checkbox"
                        aria-label="Selecionar animais visíveis"
                        checked={
                          visiblePets.length > 0 &&
                          visiblePets.every((pet) => selectedIds.has(pet.id))
                        }
                        ref={(element) => {
                          if (element) {
                            element.indeterminate =
                              visiblePets.some((pet) => selectedIds.has(pet.id)) &&
                              !visiblePets.every((pet) => selectedIds.has(pet.id));
                          }
                        }}
                        onChange={toggleAllVisible}
                      />
                    </th>
                    <th>Animal</th>
                    <th>Status</th>
                    <th>Responsável</th>
                    <th>Localização</th>
                    <th>Cadastro</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {visiblePets.map((pet) => (
                    <tr key={pet.id}>
                      <td className="admin-checkbox-column">
                        <input
                          className="admin-table-checkbox"
                          type="checkbox"
                          aria-label={`Selecionar ${pet.name}`}
                          checked={selectedIds.has(pet.id)}
                          onChange={() => togglePet(pet.id)}
                        />
                      </td>
                      <td>
                        <div className="admin-entity-cell">
                          <span className="admin-pet-thumb" aria-hidden="true">
                            {pet.image ? (
                              <img src={pet.image} alt="" />
                            ) : (
                              <PawPrint size={19} strokeWidth={1.7} />
                            )}
                          </span>
                          <span className="admin-entity-copy">
                            <strong>{pet.name}</strong>
                            <small>
                              {pet.species} · {pet.breed}
                            </small>
                            <small>
                              {pet.sexLabel} · {pet.sizeLabel}
                            </small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-status-cell">
                          <select
                            className="admin-inline-select"
                            value={pet.statusDb}
                            disabled={busyPetId === pet.id}
                            aria-label={`Alterar status de ${pet.name}`}
                            onChange={(event) => changeStatus(pet, event.target.value)}
                          >
                            {ADMIN_PET_STATUS_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {pet.hidden && <AdminBadge tone="danger">Oculto</AdminBadge>}
                        </div>
                      </td>
                      <td>
                        <div className="admin-table-contact">
                          <span>{pet.owner?.name ?? 'Responsável'}</span>
                          <small>{pet.owner?.email || 'E-mail não informado'}</small>
                        </div>
                      </td>
                      <td>{pet.location}</td>
                      <td>{formatAdminDate(pet.createdAt)}</td>
                      <td>
                        <div className="admin-table-actions">
                          <button
                            className="admin-icon-button"
                            type="button"
                            title="Ver detalhes"
                            aria-label={`Ver detalhes de ${pet.name}`}
                            onClick={() => setDetailsPet(pet)}
                          >
                            <Eye size={16} strokeWidth={1.8} aria-hidden="true" />
                          </button>
                          <button
                            className="admin-icon-button"
                            type="button"
                            title="Editar informações"
                            aria-label={`Editar ${pet.name}`}
                            onClick={() => {
                              setEditError('');
                              setEditPet(pet);
                            }}
                          >
                            <Pencil size={16} strokeWidth={1.8} aria-hidden="true" />
                          </button>
                          <button
                            className={`admin-icon-button${pet.hidden ? '' : ' is-danger'}`}
                            type="button"
                            title={pet.hidden ? 'Reexibir anúncio' : 'Ocultar anúncio'}
                            aria-label={`${pet.hidden ? 'Reexibir' : 'Ocultar'} anúncio de ${pet.name}`}
                            disabled={busyPetId === pet.id}
                            onClick={() => openModeration(pet)}
                          >
                            {pet.hidden ? (
                              <Eye size={16} strokeWidth={1.8} aria-hidden="true" />
                            ) : (
                              <EyeOff size={16} strokeWidth={1.8} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <AdminEmptyState title="Nenhum animal encontrado">
              Ajuste a busca ou os filtros para encontrar os anúncios.
            </AdminEmptyState>
          )}
        </>
      )}

      {detailsPet && (
        <AdminPetDetailsModal
          pet={detailsPet}
          onClose={() => setDetailsPet(null)}
          onEdit={() => {
            setEditError('');
            setEditPet(detailsPet);
            setDetailsPet(null);
          }}
        />
      )}

      {editPet && (
        <AdminPetEditModal
          pet={editPet}
          species={species}
          onClose={() => setEditPet(null)}
          onSave={saveEdit}
          saving={saving}
          error={editError}
        />
      )}

      {hideTarget && (
        <AdminConfirmModal
          eyebrow="Moderação"
          title={hideTarget.hidden ? 'Ocultar anúncio' : 'Reexibir anúncio'}
          description={
            hideTarget.hidden
              ? 'O anúncio deixará de aparecer nas páginas públicas. O responsável continua vendo o animal na área dele.'
              : 'O anúncio voltará a aparecer nas páginas públicas imediatamente.'
          }
          confirmLabel={hideTarget.hidden ? 'Ocultar anúncio' : 'Reexibir anúncio'}
          tone={hideTarget.hidden ? 'danger' : 'primary'}
          onConfirm={confirmModeration}
          onClose={() => setHideTarget(null)}
          busy={busyPetId === hideTarget.pet.id}
          error={actionError}
        >
          <div className="admin-modal-entity">
            <span className="admin-pet-thumb" aria-hidden="true">
              {hideTarget.pet.image ? (
                <img src={hideTarget.pet.image} alt="" />
              ) : (
                <PawPrint size={19} strokeWidth={1.7} />
              )}
            </span>
            <span>
              <strong>{hideTarget.pet.name}</strong>
              <small>
                {hideTarget.pet.species} · {hideTarget.pet.owner?.name}
              </small>
            </span>
          </div>

          {hideTarget.hidden && (
            <label className="admin-field">
              Motivo da ocultação
              <textarea
                autoFocus
                rows={3}
                maxLength={500}
                value={reason}
                placeholder="Ex.: anúncio com informações falsas ou conteúdo inadequado."
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          )}
        </AdminConfirmModal>
      )}

      {bulkAction && (
        <AdminConfirmModal
          eyebrow="Moderação em lote"
          title={
            bulkAction.type === 'status'
              ? 'Alterar status dos animais'
              : bulkAction.type === 'hide'
                ? 'Ocultar anúncios selecionados'
                : 'Reexibir anúncios selecionados'
          }
          description={
            bulkAction.type === 'status'
              ? `O status de ${selectedPets.length} animal(is) será alterado para “${ADMIN_PET_STATUS[bulkAction.status]?.label ?? bulkAction.status}”.`
              : bulkAction.type === 'hide'
                ? `${selectedPets.length} anúncio(s) deixarão de aparecer nas páginas públicas.`
                : `${selectedPets.length} anúncio(s) voltarão a aparecer nas páginas públicas.`
          }
          confirmLabel={
            bulkAction.type === 'status'
              ? 'Alterar status'
              : bulkAction.type === 'hide'
                ? 'Ocultar anúncios'
                : 'Reexibir anúncios'
          }
          tone={bulkAction.type === 'hide' ? 'danger' : 'primary'}
          onConfirm={confirmBulkAction}
          onClose={() => setBulkAction(null)}
          busy={bulkBusy}
          error={actionError}
        >
          <div className="admin-modal-selection">
            <strong>{selectedPets.length} animal(is) selecionado(s)</strong>
            <small>
              {selectedPets
                .slice(0, 4)
                .map((pet) => pet.name)
                .join(', ')}
              {selectedPets.length > 4 ? ` e mais ${selectedPets.length - 4}` : ''}
            </small>
          </div>
          {bulkAction.type === 'hide' && (
            <label className="admin-field">
              Motivo da ocultação
              <textarea
                autoFocus
                rows={3}
                maxLength={500}
                value={reason}
                placeholder="Ex.: informações inconsistentes ou conteúdo inadequado."
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          )}
        </AdminConfirmModal>
      )}
    </main>
  );
}
