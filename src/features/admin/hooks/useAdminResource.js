import { useCallback, useEffect, useState } from 'react';

// Carrega dados administrativos e permite recarregar ou atualizar o estado
// local depois de uma ação (sem perder a lista já renderizada).
export function useAdminResource(loader) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    loader()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ data: null, loading: false, error });
      });

    return () => {
      active = false;
    };
  }, [loader, reloadKey]);

  const reload = useCallback(() => {
    // O estado de carregamento é ligado pelo manipulador do evento, não dentro
    // do efeito, para evitar renderizações em cascata.
    setState((current) => ({ ...current, loading: true, error: null }));
    setReloadKey((key) => key + 1);
  }, []);

  const setData = useCallback((updater) => {
    setState((current) => ({
      ...current,
      data: typeof updater === 'function' ? updater(current.data) : updater,
    }));
  }, []);

  return { ...state, reload, setData };
}
