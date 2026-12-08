import { useLayoutEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { loadSettings } from '../../../features/settings/services/settingsService';
import { Footer } from './Footer';
import { Header } from './Header';

// Estrutura comum das páginas do site: cabeçalho no topo e, abaixo, a página da rota atual (<Outlet />).
// O texto da busca fica aqui para o campo do cabeçalho e o da home usarem o mesmo valor.
export function AppLayout() {
  const [search, setSearch] = useState('');
  const { session } = useAuth();
  const userId = session?.user?.id;

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!userId) {
      delete root.dataset.reduceMotion;
      return undefined;
    }

    try {
      root.dataset.reduceMotion = String(loadSettings(userId).accessibility.reduceMotion);
    } catch (error) {
      console.error('Não foi possível carregar as preferências de acessibilidade.', error);
      root.dataset.reduceMotion = 'false';
    }

    return () => {
      delete root.dataset.reduceMotion;
    };
  }, [userId]);

  return (
    <div className="app-shell">
      <Header search={search} onSearchChange={setSearch} />
      <Outlet context={{ search, setSearch }} />
      <Footer />
    </div>
  );
}
