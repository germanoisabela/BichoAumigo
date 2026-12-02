import { createContext } from 'react';

// Estado compartilhado dos pets favoritados.
// Hoje ele vive no localStorage; para migrar ao Supabase basta trocar as
// funções do FavoritesProvider por chamadas à tabela public.favoritos.
export const FavoritesContext = createContext(null);
