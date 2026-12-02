import { ErrorMessage } from '../components/common/ErrorMessage';
import { Loading } from '../components/common/Loading';
import { OwnerProfile } from '../components/owners/OwnerProfile';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import { useGoBack } from '../hooks/useGoBack';
import { listPetsByOwner } from '../services/petsService';

// Perfil de quem está logado: rota /perfil.
// Por enquanto mostra o mesmo perfil público; a edição dos dados vem numa etapa futura.
export function Profile() {
  const { currentUser, loading: authLoading } = useAuth();
  const goBack = useGoBack('/');
  const {
    data: pets,
    loading: petsLoading,
    error,
  } = useAsyncData(listPetsByOwner, currentUser?.id);

  if (authLoading) return <Loading label="Carregando seu perfil..." />;

  if (!currentUser) {
    return (
      <ErrorMessage message="Não encontramos o cadastro deste usuário. Saia e entre novamente; se o problema continuar, fale com o suporte." />
    );
  }

  if (petsLoading) return <Loading label="Carregando seus animais..." />;
  if (error) {
    return (
      <ErrorMessage message="Não foi possível carregar seus animais. Tente novamente em instantes." />
    );
  }

  return <OwnerProfile owner={currentUser} pets={pets} onBack={goBack} />;
}
