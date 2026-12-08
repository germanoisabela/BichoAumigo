import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth';
import { Loading } from '../../../shared/components/common/Loading';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';

// Protege todo o painel /admin. A checagem do front-end é apenas a primeira
// barreira: as políticas de RLS do Supabase também exigem role = 'admin'.
export function AdminRoute() {
  const { loading, isAuthenticated, isAdmin, refreshProfile, session } = useAuth();
  const authUserId = session?.user?.id;
  const [profileCheck, setProfileCheck] = useState(null);

  useEffect(() => {
    if (loading || !isAuthenticated || !authUserId) return;

    let active = true;

    // Revalida também quando o estado local ainda não reconhece a promoção.
    refreshProfile()
      .then(() => {
        if (active) setProfileCheck({ authUserId, status: 'complete' });
      })
      .catch((error) => {
        console.error('Não foi possível revalidar as permissões do administrador.', error);
        if (active) setProfileCheck({ authUserId, status: 'error' });
      });

    return () => {
      active = false;
    };
  }, [loading, isAuthenticated, authUserId, refreshProfile]);

  if (loading) {
    return <Loading label="Verificando permissões..." />;
  }

  // Sem sessão ou sem papel de administrador: volta direto para a Home,
  // sem renderizar nenhuma tela administrativa.
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (!authUserId) {
    return <ErrorMessage message="Não foi possível identificar sua sessão. Entre novamente." />;
  }
  if (profileCheck?.authUserId !== authUserId) {
    return <Loading label="Verificando permissões..." />;
  }
  if (profileCheck.status === 'error') {
    return (
      <ErrorMessage message="Não foi possível verificar suas permissões. Atualize a página e tente novamente." />
    );
  }
  if (!isAdmin) return <Navigate to="/" replace />;

  return <Outlet />;
}
