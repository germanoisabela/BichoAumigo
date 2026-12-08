import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { FavoritesContext } from './FavoritesContext';

// Uma única chave guarda a lista de cada pessoa. Ao ligar no Supabase, basta
// trocar este armazenamento pelas chamadas à tabela public.favoritos.
const STORAGE_KEY = 'bichoaumigo:favoritos';
const EMPTY_LIST = [];

function normalizeEntry(entry, fallbackDate) {
  const id = Number(entry?.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;

  const addedAt = Number(entry?.addedAt);
  return { id, addedAt: Number.isFinite(addedAt) ? addedAt : fallbackDate };
}

// Descarta ids inválidos e duplicados de uma lista salva.
function normalizeList(list) {
  const now = Date.now();
  const seen = new Set();
  const favorites = [];

  for (const item of list) {
    const entry = normalizeEntry(item, now);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    favorites.push(entry);
  }

  return favorites;
}

// Lê o armazenamento uma vez, já validando o formato.
function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const store = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!Array.isArray(value)) continue;
      const list = normalizeList(value);
      if (list.length > 0) store[key] = list;
    }

    return store;
  } catch {
    // Navegador sem localStorage ou JSON corrompido: começa vazio.
    return {};
  }
}

export function FavoritesProvider({ children }) {
  const { session } = useAuth();
  // Usa o id da sessão (e não o do perfil) para a lista continuar disponível
  // mesmo se a linha em public.usuarios ainda estiver carregando.
  const userId = session?.user?.id ?? null;

  const [store, setStore] = useState(readStore);

  // Persistir é sincronizar com um sistema externo: permitido em efeito.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Sem armazenamento, a lista continua funcionando durante a sessão.
    }
  }, [store]);

  const favorites = useMemo(
    () => (userId ? (store[userId] ?? EMPTY_LIST) : EMPTY_LIST),
    [store, userId],
  );

  const updateFavorites = useCallback(
    (updater) => {
      if (!userId) return;

      setStore((current) => {
        const currentList = current[userId] ?? EMPTY_LIST;
        const nextList = updater(currentList);
        if (nextList === currentList) return current;
        return { ...current, [userId]: nextList };
      });
    },
    [userId],
  );

  const addFavorite = useCallback(
    (petId, addedAt) => {
      const id = Number(petId);
      if (!Number.isSafeInteger(id) || id <= 0) return;

      updateFavorites((current) => {
        if (current.some((entry) => entry.id === id)) return current;

        const timestamp = Number(addedAt);
        return [...current, { id, addedAt: Number.isFinite(timestamp) ? timestamp : Date.now() }];
      });
    },
    [updateFavorites],
  );

  const removeFavorite = useCallback(
    (petId) => {
      const id = Number(petId);
      updateFavorites((current) => current.filter((entry) => entry.id !== id));
    },
    [updateFavorites],
  );

  const toggleFavorite = useCallback(
    (petId) => {
      const id = Number(petId);
      if (!Number.isSafeInteger(id) || id <= 0) return;

      updateFavorites((current) =>
        current.some((entry) => entry.id === id)
          ? current.filter((entry) => entry.id !== id)
          : [...current, { id, addedAt: Date.now() }],
      );
    },
    [updateFavorites],
  );

  const favoriteIds = useMemo(() => new Set(favorites.map((entry) => entry.id)), [favorites]);

  const isFavorite = useCallback((petId) => favoriteIds.has(Number(petId)), [favoriteIds]);

  const value = useMemo(
    () => ({
      favorites,
      favoriteIds,
      count: favorites.length,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }),
    [favorites, favoriteIds, isFavorite, addFavorite, removeFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
