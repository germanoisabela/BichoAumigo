import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth';
import { Loading } from '../../../shared/components/common/Loading';

// Protege todo o painel /admin. A checagem do front-end é apenas a primeira
// barreira: as políticas de RLS do Supabase também exigem role = 'admin'.
export function AdminRoute() {
  const { loading, isAuthenticated, isAdmin, refreshProfile } = useAuth();

  useEffect(() => {
    if (loading || !isAuthenticated || !isAdmin) return;

    // Revalida o papel ao entrar no painel para refletir promoções/remoções
    // feitas em outra sessão ou aba.
    refreshProfile().catch((error) => {
      console.error('Não foi possível revalidar as permissões do administrador.', error);
    });
  }, [loading, isAuthenticated, isAdmin, refreshProfile]);

  if (loading) return <Loading label="Verificando permissões..." />;

  // Sem sessão ou sem papel de administrador: volta direto para a Home,
  // sem renderizar nenhuma tela administrativa.
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
