import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { AccountSidebar } from '../components/AccountSidebar';
import { ProfilePersonalForm } from '../components/ProfilePersonalForm';
import { ProfileQuickStats } from '../components/ProfileQuickStats';
import { SponsorshipActivityPanel } from '../components/SponsorshipActivityPanel';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { useAuth } from '../../auth/hooks/useAuth';
import { useFavorites } from '../../favorites/hooks/useFavorites';
import { countPetsByOwner } from '../../pets/services/petsService';
import './Profile.css';

export function Profile() {
  const { currentUser, session, loading: authLoading, refreshProfile } = useAuth();
  const { count: favoriteCount } = useFavorites();
  const {
    data: petCount,
    loading: petsLoading,
    error: petsError,
  } = useAsyncData(countPetsByOwner, currentUser?.id);

  if (authLoading) return <Loading label="Carregando seu perfil..." />;

  if (!currentUser) {
    return (
      <ErrorMessage message="Não encontramos o cadastro deste usuário. Saia e entre novamente; se o problema continuar, fale com o suporte." />
    );
  }

  return (
    <main className="profile-edit-page">
      <Link className="profile-edit-back" to="/">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar ao início
      </Link>

      <header className="profile-edit-heading">
        <p className="section-eyebrow">Minha conta</p>
        <h1>Editar perfil</h1>
        <p>Atualize suas informações de contato, apresentação e segurança da conta.</p>
      </header>

      <div className="profile-edit-layout">
        <AccountSidebar active="profile" />
        <div className="profile-edit-main">
          <ProfilePersonalForm
            profile={currentUser}
            authUserId={session?.user?.id}
            onProfileUpdated={refreshProfile}
          />
          <ProfileQuickStats
            favoriteCount={favoriteCount}
            petCount={petCount ?? 0}
            petsLoading={petsLoading}
            petsError={petsError}
          />
          <SponsorshipActivityPanel mode="made" userId={currentUser.id} />
        </div>
      </div>
    </main>
  );
}
