import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { ShelterHeaderCard } from '../../organizations/components/ShelterHeaderCard';
import { DeletePetModal } from '../components/DeletePetModal';
import { EditPetModal } from '../components/EditPetModal';
import { EmptyPetsState } from '../components/EmptyPetsState';
import { ManagedPetCard } from '../components/ManagedPetCard';
import { PetStatusFilters } from '../components/PetStatusFilters';
import { PET_STATUS } from '../constants/petStatuses';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { useAuth } from '../../auth/hooks/useAuth';
import {
  deleteManagedPet,
  listPetsByOwner,
  updateManagedPet,
  updateManagedPetStatus,
} from '../services/petsService';
import './ManagedPets.css';

const EMPTY_PETS = [];

export function ManagedPets() {
  const { currentUser, loading: authLoading } = useAuth();
  const { data, loading, error } = useAsyncData(listPetsByOwner, currentUser?.id);
  const [localPets, setLocalPets] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [editingPet, setEditingPet] = useState(null);
  const [deletingPet, setDeletingPet] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingPetId, setUpdatingPetId] = useState(null);
  const [modalError, setModalError] = useState('');
  const [mutationError, setMutationError] = useState('');
  const [notice, setNotice] = useState('');

  const pets = localPets ?? data ?? EMPTY_PETS;

  const visiblePets = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');

    return pets.filter((pet) => {
      const matchesSearch =
        term === '' ||
        [pet.name, pet.type, pet.breed].some((value) =>
          value?.toLocaleLowerCase('pt-BR').includes(term),
        );
      const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(pet.status);

      return matchesSearch && matchesStatus;
    });
  }, [pets, search, selectedStatuses]);

  function toggleStatus(status) {
    setSelectedStatuses((current) =>
      current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
    );
  }

  function openEdit(pet) {
    setModalError('');
    setEditingPet(pet);
  }

  function openDelete(pet) {
    setModalError('');
    setDeletingPet(pet);
  }

  async function handleSaveEdit(values) {
    const name = values.name.trim();
    if (name.length < 2) {
      setModalError('O nome precisa ter pelo menos 2 caracteres.');
      return;
    }

    setSavingEdit(true);
    setModalError('');
    setMutationError('');

    try {
      await updateManagedPet(currentUser.id, editingPet.id, { ...values, name });
      setLocalPets((current) =>
        (current ?? data ?? []).map((pet) =>
          pet.id === editingPet.id
            ? {
                ...pet,
                name,
                description: values.description.trim(),
                status: values.status,
                sponsorshipEnabled: values.sponsorshipEnabled,
                pixKey: values.sponsorshipEnabled ? values.pixKey.trim() : '',
                needs: values.sponsorshipEnabled ? values.needs : [],
              }
            : pet,
        ),
      );
      setNotice(`${name} foi atualizado.`);
      setEditingPet(null);
    } catch (saveError) {
      console.error('Não foi possível atualizar o animal.', saveError);
      setModalError('Não foi possível salvar as alterações. Tente novamente.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleStatusChange(pet, status) {
    if (!Object.values(PET_STATUS).includes(status) || status === pet.status) return;

    setUpdatingPetId(pet.id);
    setMutationError('');
    setNotice('');

    try {
      await updateManagedPetStatus(currentUser.id, pet.id, status);
      setLocalPets((current) =>
        (current ?? data ?? []).map((item) => (item.id === pet.id ? { ...item, status } : item)),
      );
      setNotice(`Status de ${pet.name} atualizado.`);
    } catch (statusError) {
      console.error('Não foi possível atualizar o status do animal.', statusError);
      setMutationError(`Não foi possível atualizar o status de ${pet.name}. Tente novamente.`);
    } finally {
      setUpdatingPetId(null);
    }
  }

  async function handleDelete() {
    if (!deletingPet) return;

    setDeleting(true);
    setModalError('');

    try {
      const result = await deleteManagedPet(currentUser.id, deletingPet.id);
      setLocalPets((current) => (current ?? data ?? []).filter((pet) => pet.id !== deletingPet.id));
      setNotice(
        result.storageCleanupFailed
          ? `${deletingPet.name} foi removido, mas algumas fotos não puderam ser apagadas.`
          : `${deletingPet.name} foi removido da lista.`,
      );
      setDeletingPet(null);
    } catch (deleteError) {
      console.error('Não foi possível remover o animal.', deleteError);
      setModalError('Não foi possível remover o animal. Tente novamente.');
    } finally {
      setDeleting(false);
    }
  }

  if (authLoading) return <Loading label="Carregando sua conta..." />;
  if (!currentUser) {
    return (
      <ErrorMessage message="Não encontramos sua conta. Entre novamente para gerenciar seus animais." />
    );
  }
  if (loading) return <Loading label="Carregando seus animais..." />;
  if (error) {
    return (
      <ErrorMessage message="Não foi possível carregar seus animais. Tente novamente em instantes." />
    );
  }

  const hasFilters = search.trim() !== '' || selectedStatuses.length > 0;

  function clearFilters() {
    setSearch('');
    setSelectedStatuses([]);
  }

  return (
    <main className="managed-pets-page">
      <Link className="profile-back managed-pets-back" to="/perfil">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar ao perfil
      </Link>

      <header className="managed-pets-heading">
        <div>
          <p className="section-eyebrow">Área do responsável</p>
          <h1>Meus animais</h1>
          <p>Gerencie seus anúncios e acompanhe os bichinhos sob seus cuidados.</p>
        </div>
        <Link className="managed-button-primary managed-heading-cta" to="/cadastrar-animal">
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" /> Cadastrar novo animal
        </Link>
      </header>

      <div className="managed-pets-top">
        <ShelterHeaderCard owner={currentUser} petCount={pets.length} />
        <PetStatusFilters
          selectedStatuses={selectedStatuses}
          onToggleStatus={toggleStatus}
          search={search}
          onSearchChange={setSearch}
        />
      </div>

      {notice && (
        <p className="managed-notice" role="status">
          {notice}
        </p>
      )}
      {mutationError && (
        <p className="managed-mutation-error" role="alert">
          {mutationError}
        </p>
      )}

      <section className="managed-pets-results" aria-labelledby="managed-pets-list-title">
        <div className="managed-pets-results-heading">
          <div>
            <p className="section-eyebrow">Sua turma</p>
            <h2 id="managed-pets-list-title">Animais cadastrados</h2>
          </div>
          <span>
            {visiblePets.length} de {pets.length}
          </span>
        </div>

        {visiblePets.length > 0 ? (
          <div className="managed-pets-grid">
            {visiblePets.map((pet) => (
              <ManagedPetCard
                key={pet.id}
                pet={pet}
                onEdit={openEdit}
                onDelete={openDelete}
                onStatusChange={handleStatusChange}
                isUpdating={updatingPetId === pet.id}
              />
            ))}
          </div>
        ) : (
          <EmptyPetsState
            filtering={hasFilters}
            onClearFilters={hasFilters ? clearFilters : undefined}
          />
        )}
      </section>

      {visiblePets.length > 0 && (
        <div className="managed-pets-footer">
          <Link className="managed-button-primary" to="/cadastrar-animal">
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" /> Cadastrar novo animal
          </Link>
        </div>
      )}

      {editingPet && (
        <EditPetModal
          key={editingPet.id}
          pet={editingPet}
          onClose={() => setEditingPet(null)}
          onSave={handleSaveEdit}
          saving={savingEdit}
          error={modalError}
        />
      )}

      {deletingPet && (
        <DeletePetModal
          pet={deletingPet}
          onClose={() => setDeletingPet(null)}
          onConfirm={handleDelete}
          deleting={deleting}
          error={modalError}
        />
      )}
    </main>
  );
}
