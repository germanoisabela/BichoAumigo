import { useMemo, useState } from 'react';
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  AdminConfirmModal,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
  AdminSearchField,
} from '../components/AdminUI';
import { AdminCatalogItemModal } from '../components/AdminCatalogItemModal';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { useAdminResource } from '../hooks/useAdminResource';
import {
  createBreed,
  createSpecies,
  deleteBreed,
  deleteSpecies,
  listAdminCatalog,
  updateBreed,
  updateSpecies,
} from '../services/adminService';
import { describeAdminError, normalizeAdminSearch } from '../utils/admin';
import './AdminPages.css';

export function AdminCatalogPage() {
  const { data, loading, error, reload } = useAdminResource(listAdminCatalog);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const species = useMemo(() => data?.species ?? [], [data]);
  const breeds = useMemo(() => data?.breeds ?? [], [data]);
  const petsBySpecies = data?.petsBySpecies ?? {};
  const totalPets = Object.values(petsBySpecies).reduce((total, count) => total + count, 0);

  const breedsBySpecies = useMemo(() => {
    const counts = new Map();

    for (const breed of breeds) {
      counts.set(breed.speciesId, (counts.get(breed.speciesId) ?? 0) + 1);
    }

    return counts;
  }, [breeds]);

  const term = normalizeAdminSearch(search);

  const visibleSpecies = useMemo(
    () => species.filter((item) => !term || normalizeAdminSearch(item.name).includes(term)),
    [species, term],
  );

  const visibleBreeds = useMemo(
    () =>
      breeds.filter(
        (item) =>
          !term ||
          normalizeAdminSearch(item.name).includes(term) ||
          normalizeAdminSearch(item.speciesName).includes(term),
      ),
    [breeds, term],
  );

  function openModal(type, item = null) {
    setFormError('');
    setActionError('');
    setNotice('');
    setModal({ type, item });
  }

  async function saveItem(values) {
    if (!modal) return;

    setSaving(true);
    setFormError('');

    try {
      if (modal.type === 'especie') {
        if (modal.item) {
          await updateSpecies(modal.item.id, values.nome);
          setNotice(`Espécie “${values.nome}” atualizada.`);
        } else {
          await createSpecies(values.nome);
          setNotice(`Espécie “${values.nome}” adicionada ao catálogo.`);
        }
      } else if (modal.item) {
        await updateBreed({
          id: modal.item.id,
          speciesId: values.id_especie,
          name: values.nome,
        });
        setNotice(`Raça “${values.nome}” atualizada.`);
      } else {
        await createBreed({ speciesId: values.id_especie, name: values.nome });
        setNotice(`Raça “${values.nome}” adicionada ao catálogo.`);
      }

      setModal(null);
      reload();
    } catch (failure) {
      setFormError(describeAdminError(failure, 'Não foi possível salvar este item do catálogo.'));
    } finally {
      setSaving(false);
    }
  }

  function openDelete(type, item) {
    setDeleteTarget({ type, item });
    setActionError('');
    setNotice('');
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    const { type, item } = deleteTarget;
    setDeleting(true);
    setActionError('');

    try {
      if (type === 'especie') {
        await deleteSpecies(item.id);
        setNotice(`Espécie “${item.name}” removida.`);
      } else {
        await deleteBreed(item.id);
        setNotice(`Raça “${item.name}” removida.`);
      }

      setDeleteTarget(null);
      reload();
    } catch (failure) {
      setActionError(
        describeAdminError(
          failure,
          'Não foi possível excluir este item. Ele pode estar em uso por animais ou raças.',
        ),
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="admin-page">
      <AdminPageHeader
        eyebrow="Espécies e raças"
        title="Catálogo"
        description="Gerencie as opções usadas nos formulários de cadastro de animais, sem precisar acessar o banco de dados."
        actions={
          <>
            <button className="admin-button admin-button-secondary" type="button" onClick={reload}>
              <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" /> Atualizar
            </button>
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={() => openModal('especie')}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" /> Nova espécie
            </button>
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={() => openModal('raca')}
              disabled={species.length === 0}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" /> Nova raça
            </button>
          </>
        }
      />

      {notice && <AdminNotice>{notice}</AdminNotice>}

      {loading && <Loading label="Carregando o catálogo..." />}
      {error && <ErrorMessage message="Não foi possível carregar o catálogo. Tente novamente." />}

      {!loading && !error && (
        <>
          <div className="admin-toolbar admin-toolbar-compact">
            <AdminSearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar espécie ou raça..."
              label="Buscar no catálogo"
            />
            <p className="admin-toolbar-hint">
              {species.length} espécie{species.length === 1 ? '' : 's'} · {breeds.length} raça
              {breeds.length === 1 ? '' : 's'} · {totalPets}{' '}
              {totalPets === 1 ? 'animal' : 'animais'}
            </p>
          </div>

          <div className="admin-catalog-grid">
            <section
              className="admin-card admin-catalog-panel"
              aria-labelledby="admin-species-title"
            >
              <div className="admin-card-heading">
                <div>
                  <p className="admin-eyebrow">Categorias</p>
                  <h2 id="admin-species-title">Espécies</h2>
                </div>
                <button
                  className="admin-icon-button"
                  type="button"
                  title="Adicionar espécie"
                  aria-label="Adicionar espécie"
                  onClick={() => openModal('especie')}
                >
                  <Plus size={16} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {visibleSpecies.length > 0 ? (
                <ul className="admin-catalog-list">
                  {visibleSpecies.map((item) => (
                    <li className="admin-catalog-item" key={item.id}>
                      <span className="admin-catalog-item-main">
                        <strong>{item.name}</strong>
                        <small>
                          {breedsBySpecies.get(item.id) ?? 0} raça
                          {(breedsBySpecies.get(item.id) ?? 0) === 1 ? '' : 's'} cadastrada
                          {(breedsBySpecies.get(item.id) ?? 0) === 1 ? '' : 's'}
                        </small>
                        <small>
                          {petsBySpecies[item.id] ?? 0}{' '}
                          {(petsBySpecies[item.id] ?? 0) === 1
                            ? 'animal vinculado'
                            : 'animais vinculados'}
                        </small>
                      </span>
                      <span className="admin-catalog-item-actions">
                        <button
                          className="admin-icon-button"
                          type="button"
                          title="Editar espécie"
                          aria-label={`Editar ${item.name}`}
                          onClick={() => openModal('especie', item)}
                        >
                          <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                        <button
                          className="admin-icon-button is-danger"
                          type="button"
                          title="Excluir espécie"
                          aria-label={`Excluir ${item.name}`}
                          onClick={() => openDelete('especie', item)}
                        >
                          <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <AdminEmptyState title="Nenhuma espécie encontrada">
                  Ajuste a busca ou adicione uma nova espécie.
                </AdminEmptyState>
              )}
            </section>

            <section
              className="admin-card admin-catalog-panel"
              aria-labelledby="admin-breeds-title"
            >
              <div className="admin-card-heading">
                <div>
                  <p className="admin-eyebrow">Variações</p>
                  <h2 id="admin-breeds-title">Raças</h2>
                </div>
                <button
                  className="admin-icon-button"
                  type="button"
                  title="Adicionar raça"
                  aria-label="Adicionar raça"
                  disabled={species.length === 0}
                  onClick={() => openModal('raca')}
                >
                  <Plus size={16} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {visibleBreeds.length > 0 ? (
                <ul className="admin-catalog-list">
                  {visibleBreeds.map((item) => (
                    <li className="admin-catalog-item" key={item.id}>
                      <span className="admin-catalog-item-main">
                        <strong>{item.name}</strong>
                        <small>{item.speciesName || 'Espécie não informada'}</small>
                      </span>
                      <span className="admin-catalog-item-actions">
                        <button
                          className="admin-icon-button"
                          type="button"
                          title="Editar raça"
                          aria-label={`Editar ${item.name}`}
                          onClick={() => openModal('raca', item)}
                        >
                          <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                        <button
                          className="admin-icon-button is-danger"
                          type="button"
                          title="Excluir raça"
                          aria-label={`Excluir ${item.name}`}
                          onClick={() => openDelete('raca', item)}
                        >
                          <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <AdminEmptyState title="Nenhuma raça encontrada">
                  Ajuste a busca ou adicione uma nova raça.
                </AdminEmptyState>
              )}
            </section>
          </div>
        </>
      )}

      {modal && (
        <AdminCatalogItemModal
          type={modal.type}
          item={modal.item}
          species={species}
          onClose={() => setModal(null)}
          onSave={saveItem}
          saving={saving}
          error={formError}
        />
      )}

      {deleteTarget && (
        <AdminConfirmModal
          eyebrow="Catálogo"
          title={`Excluir ${deleteTarget.type === 'especie' ? 'espécie' : 'raça'}`}
          description={
            deleteTarget.type === 'especie'
              ? 'A espécie só pode ser excluída se não houver raças ou animais vinculados a ela.'
              : 'A raça só pode ser excluída se não houver animais vinculados a ela.'
          }
          confirmLabel="Excluir"
          tone="danger"
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
          busy={deleting}
          error={actionError}
        >
          <p className="admin-modal-description">
            Tem certeza de que deseja excluir <strong>{deleteTarget.item.name}</strong>? Esta ação
            não pode ser desfeita.
          </p>
        </AdminConfirmModal>
      )}
    </main>
  );
}
