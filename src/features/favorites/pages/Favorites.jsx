import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { ArrowLeft, X } from 'lucide-react';
import { EmptyFavoritesState } from '../components/EmptyFavoritesState';
import { FavoriteFilters } from '../components/FavoriteFilters';
import { FavoriteHeader } from '../components/FavoriteHeader';
import { FavoritePetCard } from '../components/FavoritePetCard';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { CATEGORIES } from '../../pets/constants/categories';
import { ALL } from '../../pets/constants/filters';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { useFavorites } from '../hooks/useFavorites';
import { listPets } from '../../pets/services/petsService';
import './Favorites.css';

const OTHER_CATEGORY = 'Outros';
const MAIN_CATEGORIES = CATEGORIES.filter(
  (item) => item.name !== ALL && item.name !== OTHER_CATEGORY,
).map((item) => item.name);

const SORT = {
  RECENT: 'recentes',
  OLDEST: 'antigos',
  NAME: 'nome',
};

export function Favorites() {
  const { data, loading, error } = useAsyncData(listPets);
  const { favorites, addFavorite, removeFavorite } = useFavorites();

  // O campo de busca do cabeçalho e o da página compartilham o mesmo texto.
  const { search, setSearch } = useOutletContext();

  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [sort, setSort] = useState(SORT.RECENT);
  const [lastRemoved, setLastRemoved] = useState(null);

  // Junta os dados públicos do pet com a data em que ele foi favoritado.
  const savedPets = useMemo(() => {
    if (!data) return [];

    const addedAtById = new Map(favorites.map((entry) => [entry.id, entry.addedAt]));
    return data
      .filter((pet) => addedAtById.has(pet.id))
      .map((pet) => ({ ...pet, favoritedAt: addedAtById.get(pet.id) }));
  }, [data, favorites]);

  const filtersActive = search.trim() !== '' || category !== ALL || status !== ALL;
  const showReset = filtersActive || sort !== SORT.RECENT;

  const visiblePets = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = savedPets.filter((pet) => {
      const matchesSearch =
        term === '' ||
        [pet.name, pet.breed, pet.type, pet.owner?.name].some((value) =>
          value ? value.toLowerCase().includes(term) : false,
        );
      const matchesCategory =
        category === ALL ||
        (category === OTHER_CATEGORY ? !MAIN_CATEGORIES.includes(pet.type) : pet.type === category);
      const matchesStatus = status === ALL || pet.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    return filtered.sort((a, b) => {
      if (sort === SORT.NAME) return a.name.localeCompare(b.name, 'pt-BR');
      if (sort === SORT.OLDEST) return a.favoritedAt - b.favoritedAt;
      return b.favoritedAt - a.favoritedAt;
    });
  }, [savedPets, search, category, status, sort]);

  function handleReset() {
    setSearch('');
    setCategory(ALL);
    setStatus(ALL);
    setSort(SORT.RECENT);
  }

  function handleRemove(pet) {
    const entry = favorites.find((item) => item.id === pet.id);
    removeFavorite(pet.id);
    setLastRemoved({ pet, addedAt: entry?.addedAt });
  }

  function handleUndo() {
    if (!lastRemoved) return;
    addFavorite(lastRemoved.pet.id, lastRemoved.addedAt);
    setLastRemoved(null);
  }

  return (
    <main className="favorites-page">
      <Link className="profile-back favorites-back" to="/">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar para o início
      </Link>

      <FavoriteHeader count={favorites.length} />

      {favorites.length > 0 && (
        <FavoriteFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          status={status}
          onStatusChange={setStatus}
          sort={sort}
          onSortChange={setSort}
          showReset={showReset}
          onReset={handleReset}
        />
      )}

      {lastRemoved && (
        <div className="favorites-toast" role="status">
          <span>
            <strong>{lastRemoved.pet.name}</strong> saiu dos favoritos.
          </span>
          <button className="favorites-toast-undo" type="button" onClick={handleUndo}>
            Desfazer
          </button>
          <button
            className="favorites-toast-close"
            type="button"
            onClick={() => setLastRemoved(null)}
            aria-label="Fechar aviso"
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {loading && <Loading label="Carregando seus favoritos..." />}

      {error && (
        <ErrorMessage message="Não foi possível carregar seus favoritos. Tente novamente em instantes." />
      )}

      {!loading && !error && favorites.length === 0 && <EmptyFavoritesState />}

      {!loading && !error && favorites.length > 0 && visiblePets.length === 0 && (
        <EmptyFavoritesState filtering={filtersActive} onReset={handleReset} />
      )}

      {!loading && !error && visiblePets.length > 0 && (
        <section className="favorites-results" aria-label="Animais favoritados">
          <div className="favorites-results-heading">
            <p>
              {visiblePets.length} de {savedPets.length}{' '}
              {savedPets.length === 1 ? 'animal favorito' : 'animais favoritos'}
            </p>
            <p className="favorites-results-hint">
              Clique em um card para abrir o perfil completo.
            </p>
          </div>

          <div className="favorites-grid">
            {visiblePets.map((pet) => (
              <FavoritePetCard key={pet.id} pet={pet} onRemove={handleRemove} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
