import { useMemo, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router';
import { ArrowLeft, PawPrint, Search } from 'lucide-react';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { PetGrid } from '../components/PetGrid';
import { CATEGORIES } from '../constants/categories';
import { ALL } from '../constants/filters';
import { STATUS_FILTERS } from '../constants/petStatuses';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { listPets } from '../services/petsService';
import './CategoryPetsPage.css';

const EMPTY_PETS = [];
const KNOWN_SPECIES = new Set(
  CATEGORIES.filter((category) => category.name !== ALL && category.name !== 'Outros').map(
    (category) => category.name,
  ),
);
const SIZES = [ALL, 'Pequeno', 'Médio', 'Grande'];
const SEXES = [ALL, 'Macho', 'Fêmea'];

function normalizeSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

function matchesCategory(pet, category) {
  if (category.name === ALL) return true;
  if (category.name === 'Outros') return !KNOWN_SPECIES.has(pet.type);
  return pet.type === category.name;
}

export function CategoryPetsPage() {
  const { slug } = useParams();
  const category = CATEGORIES.find((item) => item.slug === slug);
  const { search, setSearch } = useOutletContext();
  const [status, setStatus] = useState(ALL);
  const [size, setSize] = useState(ALL);
  const [sex, setSex] = useState(ALL);
  const { data, loading, error } = useAsyncData(listPets);
  const pets = data ?? EMPTY_PETS;
  const searchTerm = normalizeSearch(search);

  const categoryPets = useMemo(
    () => pets.filter((pet) => category && matchesCategory(pet, category)),
    [pets, category],
  );
  const filteredPets = useMemo(
    () =>
      categoryPets.filter((pet) => {
        const searchableValues = [pet.name, pet.type, pet.breed, pet.location];
        const matchesSearch =
          !searchTerm ||
          searchableValues.some((value) => normalizeSearch(value).includes(searchTerm));

        return (
          matchesSearch &&
          (status === ALL || pet.status === status) &&
          (size === ALL || pet.size === size) &&
          (sex === ALL || pet.sex === sex)
        );
      }),
    [categoryPets, searchTerm, status, size, sex],
  );

  if (!category) {
    return (
      <main className="category-pets-page">
        <Link className="category-pets-back" to="/">
          <span aria-hidden="true">
            <ArrowLeft size={16} strokeWidth={1.75} />
          </span>{' '}
          Voltar à Home
        </Link>
        <section className="category-not-found" role="status">
          <h1>Categoria não encontrada</h1>
          <p>Escolha uma das categorias disponíveis para continuar explorando.</p>
          <Link to="/categorias/todos">Ver todos os animais</Link>
        </section>
      </main>
    );
  }

  const hasRefinements = Boolean(searchTerm || status !== ALL || size !== ALL || sex !== ALL);

  function clearRefinements() {
    setSearch('');
    setStatus(ALL);
    setSize(ALL);
    setSex(ALL);
  }

  return (
    <main className="category-pets-page">
      <Link className="category-pets-back" to="/">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar à Home
      </Link>

      <header className="category-pets-heading">
        <p className="section-eyebrow">Adoção responsável</p>
        <h1>{category.title}</h1>
        <p>{category.description}</p>
        {!loading && !error && (
          <span className="category-pets-count" role="status">
            {filteredPets.length}{' '}
            {filteredPets.length === 1 ? 'animal encontrado' : 'animais encontrados'}
          </span>
        )}
      </header>

      <nav className="category-switcher" aria-label="Trocar categoria">
        {CATEGORIES.map((item) => (
          <Link
            key={item.slug}
            to={`/categorias/${item.slug}`}
            aria-current={item.slug === category.slug ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="category-pets-results" aria-label={`Animais: ${category.title}`}>
        <div className="category-refinements">
          <label className="category-search-field">
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <span className="visually-hidden">Buscar por nome, espécie, raça ou localidade</span>
            <input
              type="search"
              placeholder="Buscar por nome ou localidade..."
              value={search ?? ''}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label className="category-select-field">
            <span>Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {STATUS_FILTERS.map((item) => (
                <option key={item} value={item}>
                  {item === ALL ? 'Todos os status' : item}
                </option>
              ))}
            </select>
          </label>

          <label className="category-select-field">
            <span>Porte</span>
            <select value={size} onChange={(event) => setSize(event.target.value)}>
              {SIZES.map((item) => (
                <option key={item} value={item}>
                  {item === ALL ? 'Todos os portes' : item}
                </option>
              ))}
            </select>
          </label>

          <label className="category-select-field">
            <span>Sexo</span>
            <select value={sex} onChange={(event) => setSex(event.target.value)}>
              {SEXES.map((item) => (
                <option key={item} value={item}>
                  {item === ALL ? 'Todos' : item}
                </option>
              ))}
            </select>
          </label>

          {hasRefinements && (
            <button className="category-clear-filters" type="button" onClick={clearRefinements}>
              Limpar filtros
            </button>
          )}
        </div>

        {loading && <Loading label={`Carregando ${category.label.toLowerCase()}...`} />}
        {error && (
          <ErrorMessage message="Não foi possível carregar os animais desta categoria. Tente novamente em instantes." />
        )}
        {!loading && !error && filteredPets.length > 0 && <PetGrid pets={filteredPets} />}
        {!loading && !error && filteredPets.length === 0 && (
          <div className="category-empty-state">
            <PawPrint size={20} strokeWidth={1.75} aria-hidden="true" />
            <h2>
              {categoryPets.length === 0
                ? `Ainda não há animais cadastrados em ${category.title.toLowerCase()}.`
                : 'Nenhum animal corresponde a esses filtros.'}
            </h2>
            <p>
              {categoryPets.length === 0
                ? 'Enquanto isso, você pode conhecer os animais de outras categorias.'
                : 'Tente ajustar a busca ou remover algum refinamento.'}
            </p>
            <div className="category-empty-actions">
              {hasRefinements && (
                <button type="button" onClick={clearRefinements}>
                  Limpar filtros
                </button>
              )}
              <Link to="/">Voltar à Home</Link>
              <Link to="/categorias/todos">Ver todos os animais</Link>
            </div>
          </div>
        )}
      </section>

      <section className="category-pets-footer">
        <h2>Encontre seu novo melhor amigo</h2>
        <p>Explore outras categorias ou volte à vitrine completa de animais.</p>
        <Link to="/categorias/todos">Ver todas as categorias</Link>
      </section>
    </main>
  );
}
