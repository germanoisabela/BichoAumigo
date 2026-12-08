import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { Loading } from '../../../shared/components/common/Loading';

// Protege um grupo de rotas: quem não está logado é enviado para /entrar.
// Guardamos a página que a pessoa queria abrir para voltar a ela depois do login.
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Enquanto o Supabase restaura a sessão salva, não redireciona ninguém.
  if (loading) return <Loading label="Verificando sua sessão..." />;

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/entrar" replace state={{ from }} />;
  }

  return <Outlet />;
}
