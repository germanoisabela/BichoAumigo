import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { ArrowRight, Search, X } from 'lucide-react';
import { CategorySelector } from '../components/CategorySelector';
import { HeroBannerCarousel } from '../components/HeroBannerCarousel';
import { PetFinderFilterModal } from '../components/PetFinderFilterModal';
import { EmptyState } from '../../../shared/components/common/EmptyState';
import { ErrorMessage } from '../../../shared/components/common/ErrorMessage';
import { Loading } from '../../../shared/components/common/Loading';
import { PetGrid } from '../../pets/components/PetGrid';
import { CATEGORIES } from '../../pets/constants/categories';
import { ALL } from '../../pets/constants/filters';
import { PET_STATUS, STATUS_FILTERS } from '../../pets/constants/petStatuses';
import { testimonials } from '../data/testimonials';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { listOrganizations } from '../../organizations/services/ownersService';
import { listPets } from '../../pets/services/petsService';
import './Home.css';

const OTHER_CATEGORY = 'Outros';
const MAIN_CATEGORIES = CATEGORIES.filter(
  (item) => item.name !== ALL && item.name !== OTHER_CATEGORY,
).map((item) => item.name);

const EMPTY_ADVANCED_FILTERS = {
  size: '',
  sex: '',
  ageGroup: '',
  care: [],
  location: '',
};
const EMPTY_PETS = [];

function normalizeSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

function descriptionConfirmsCompatibility(description, compatibility) {
  const topic =
    compatibility === 'children'
      ? /\bcriancas?\b/
      : /\boutros?\s+(?:pets?|animais|caes|gatos|bichos)\b/;
  const positive =
    /\b(?:docil|sociavel|convive bem|se da bem|se relaciona bem|gosta de|adora|ama|carinhos[oa]|amigavel|bom|boa)\b/;
  const negative = /\b(?:nao|nunca|evite|evitar|agressiv[oa]s?|incompat\w*|nao recomendad\w*)\b/;

  return String(description ?? '')
    .split(/[.!?\n]+/)
    .map(normalizeSearch)
    .some(
      (sentence) => topic.test(sentence) && positive.test(sentence) && !negative.test(sentence),
    );
}

function matchesAgeGroup(pet, ageGroup) {
  if (!ageGroup) return true;
  if (typeof pet.ageInMonths !== 'number') return false;
  if (ageGroup === 'Filhote') return pet.ageInMonths < 12;
  if (ageGroup === 'Adulto') return pet.ageInMonths >= 12 && pet.ageInMonths < 96;
  return pet.ageInMonths >= 96;
}

function PartnerOrganizationLink({ organization }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const initials = organization.name
    .trim()
    .split(/\s+/)
    .filter((part) => /[A-Za-zÀ-ÿ]/.test(part) && !/^demo$/i.test(part))
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toLocaleUpperCase('pt-BR');

  return (
    <Link
      className="partner-mark"
      to={`/responsavel/${organization.id}`}
      aria-label={`Ver perfil de ${organization.name}`}
      title={organization.name}
    >
      {organization.image && !imageUnavailable ? (
        <img
          src={organization.image}
          alt={organization.name}
          loading="lazy"
          onError={() => setImageUnavailable(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </Link>
  );
}

export function Home() {
  // O texto da busca vem do AppLayout (compartilhado com o campo de busca do cabeçalho).
  const { search, setSearch } = useOutletContext();
  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [advancedFilters, setAdvancedFilters] = useState(EMPTY_ADVANCED_FILTERS);
  const [finderOpen, setFinderOpen] = useState(false);
  const { data, loading, error } = useAsyncData(listPets);
  const {
    data: organizationsData,
    loading: organizationsLoading,
    error: organizationsError,
  } = useAsyncData(listOrganizations);

  const pets = data ?? EMPTY_PETS;
  const partnerOrganizations = useMemo(
    () =>
      [...(organizationsData ?? [])]
        .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))
        .slice(0, 4),
    [organizationsData],
  );
  const searchTerm = normalizeSearch(search);
  const locationTerm = normalizeSearch(advancedFilters.location);

  const filteredPets = useMemo(
    () =>
      pets.filter((pet) => {
        const matchesSearch =
          !searchTerm ||
          [pet.name, pet.type, pet.location].some((value) =>
            normalizeSearch(value).includes(searchTerm),
          );
        const matchesCategory =
          category === ALL ||
          (category === OTHER_CATEGORY
            ? !MAIN_CATEGORIES.includes(pet.type)
            : pet.type === category);
        const matchesStatus = status === ALL || pet.status === status;
        const matchesSize = !advancedFilters.size || pet.size === advancedFilters.size;
        const matchesSex = !advancedFilters.sex || pet.sex === advancedFilters.sex;
        const matchesAge = matchesAgeGroup(pet, advancedFilters.ageGroup);
        const matchesLocation =
          !locationTerm || normalizeSearch(pet.location).includes(locationTerm);
        const matchesCare = advancedFilters.care.every((care) => {
          if (care === 'Vacinado' || care === 'Castrado') return pet.health?.includes(care);
          return descriptionConfirmsCompatibility(
            pet.description,
            care === 'Dócil com crianças' ? 'children' : 'otherPets',
          );
        });

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStatus &&
          matchesSize &&
          matchesSex &&
          matchesAge &&
          matchesLocation &&
          matchesCare
        );
      }),
    [pets, searchTerm, locationTerm, category, status, advancedFilters],
  );

  const visibleSearch = String(search ?? '').trim();
  const activeFilterChips = [
    ...(visibleSearch ? [{ key: 'search', label: `Busca: ${visibleSearch}` }] : []),
    ...(category !== ALL
      ? [
          {
            key: 'category',
            label: `Espécie: ${CATEGORIES.find((item) => item.name === category)?.label ?? category}`,
          },
        ]
      : []),
    ...(status !== ALL ? [{ key: 'status', label: `Status: ${status}` }] : []),
    ...(advancedFilters.size ? [{ key: 'size', label: `Porte: ${advancedFilters.size}` }] : []),
    ...(advancedFilters.sex ? [{ key: 'sex', label: `Sexo: ${advancedFilters.sex}` }] : []),
    ...(advancedFilters.ageGroup
      ? [{ key: 'ageGroup', label: `Idade: ${advancedFilters.ageGroup}` }]
      : []),
    ...(advancedFilters.location
      ? [{ key: 'location', label: `Local: ${advancedFilters.location}` }]
      : []),
    ...advancedFilters.care.map((care) => ({ key: 'care', value: care, label: care })),
  ];

  function clearAllFilters() {
    setSearch('');
    setCategory(ALL);
    setStatus(ALL);
    setAdvancedFilters({ ...EMPTY_ADVANCED_FILTERS, care: [] });
  }

  function removeFilter(key, value) {
    if (key === 'search') setSearch('');
    if (key === 'category') setCategory(ALL);
    if (key === 'status') setStatus(ALL);
    if (key === 'care') {
      setAdvancedFilters((current) => ({
        ...current,
        care: current.care.filter((item) => item !== value),
      }));
    }
    if (['size', 'sex', 'ageGroup', 'location'].includes(key)) {
      setAdvancedFilters((current) => ({ ...current, [key]: '' }));
    }
  }

  function applyFinderFilters(filters) {
    setCategory(filters.category);
    setStatus(filters.status);
    setAdvancedFilters({
      size: filters.size,
      sex: filters.sex,
      ageGroup: filters.ageGroup,
      care: filters.care,
      location: filters.location.trim(),
    });
    setFinderOpen(false);

    window.requestAnimationFrame(() => {
      const reduceMotion =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reduceMotion === 'true';
      document.getElementById('pets')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }

  const impactStats = [
    { value: pets.length, label: 'pets na vitrine' },
    {
      value: pets.filter((pet) => pet.status === PET_STATUS.AVAILABLE).length,
      label: 'disponíveis para adoção',
    },
    { value: new Set(pets.map((pet) => pet.type)).size, label: 'espécies representadas' },
    { value: new Set(pets.map((pet) => pet.status)).size, label: 'situações de cuidado' },
  ];

  return (
    <main className="home-content">
      <HeroBannerCarousel onFindPet={() => setFinderOpen(true)} />

      <section className="pet-finder" aria-label="Encontre animais para adoção">
        <div className="filter-row">
          <label className="search-field">
            <span className="visually-hidden">Buscar animal pelo nome, espécie ou localidade</span>
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <input
              type="search"
              placeholder="Nome, espécie ou cidade..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <fieldset className="status-filters">
            <legend className="visually-hidden">Filtrar por disponibilidade</legend>
            {STATUS_FILTERS.map((petStatus) => (
              <label key={petStatus} className="status-option">
                <input
                  type="radio"
                  name="status"
                  value={petStatus}
                  checked={status === petStatus}
                  onChange={() => setStatus(petStatus)}
                />
                <span>{petStatus}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="category-section">
          <h2>Categorias</h2>
          <CategorySelector />
        </div>
      </section>

      <section className="pets-section" id="pets">
        {activeFilterChips.length > 0 && (
          <div className="active-filter-chips" aria-label="Filtros ativos">
            <span className="active-filter-label">Filtros:</span>
            {activeFilterChips.map((filter, index) => (
              <button
                className="active-filter-chip"
                key={`${filter.key}-${filter.value ?? index}`}
                type="button"
                onClick={() => removeFilter(filter.key, filter.value)}
                aria-label={`Remover filtro ${filter.label}`}
              >
                {filter.label} <X size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
        <div className="pets-heading">
          <div>
            <p className="section-eyebrow">Adoção responsável</p>
            <h2>Pets esperando por você</h2>
          </div>
          {!loading && !error && (
            <span className="pet-count">
              {filteredPets.length} {filteredPets.length === 1 ? 'pet' : 'pets'}
            </span>
          )}
        </div>

        {loading && <Loading label="Carregando os animais..." />}
        {error && (
          <ErrorMessage message="Não foi possível carregar os animais. Tente novamente em instantes." />
        )}
        {!loading && !error && (
          <>
            <PetGrid pets={filteredPets} />
            {filteredPets.length === 0 && (
              <EmptyState>Nenhum pet encontrado com esses filtros. Tente outra busca.</EmptyState>
            )}
          </>
        )}
      </section>

      <section className="impact-section" aria-labelledby="impact-title">
        <div className="impact-copy">
          <p className="impact-eyebrow">Adoção responsável transforma histórias</p>
          <h2 id="impact-title">Um novo começo muda a vida de todos.</h2>
          <p>
            Conheça os animais que estão esperando por uma família e descubra como cada adoção pode
            abrir espaço para outra história.
          </p>
        </div>
        <div className="impact-stats">
          {impactStats.map((stat) => (
            <div className="impact-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section
        className="community-section"
        id="ongs"
        aria-label="Adoção responsável e instituições parceiras"
      >
        <article className="responsible-panel">
          <p className="section-eyebrow">Um compromisso para a vida</p>
          <h2>Adoção responsável começa com cuidado.</h2>
          <p>
            Adotar é acolher um novo integrante da família. Considere seu tempo, espaço e condições
            para oferecer segurança, atenção e acompanhamento veterinário.
          </p>
          <Link className="institution-link" to="/ongs">
            Conheça as instituições <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </article>

        <div className="partners-panel" id="instituicoes">
          <p className="section-eyebrow">Juntos por eles</p>
          <h2>Rede de cuidado</h2>
          <p>ONGs e protetores fazem a diferença em cada etapa da adoção.</p>
          {organizationsLoading && <Loading label="Carregando instituições..." />}
          {organizationsError && (
            <ErrorMessage message="Não foi possível carregar as imagens das instituições." />
          )}
          {!organizationsLoading && !organizationsError && partnerOrganizations.length > 0 && (
            <div className="partner-marks" aria-label="ONGs parceiras">
              {partnerOrganizations.map((organization) => (
                <PartnerOrganizationLink key={organization.id} organization={organization} />
              ))}
            </div>
          )}
          {!organizationsLoading && !organizationsError && partnerOrganizations.length === 0 && (
            <p className="partner-empty">Nenhuma instituição disponível no momento.</p>
          )}
        </div>
      </section>

      <section className="testimonials-section" aria-labelledby="testimonials-title">
        <div className="testimonials-heading">
          <div>
            <p className="section-eyebrow">Relatos da comunidade</p>
            <h2 id="testimonials-title">Histórias que aquecem o coração</h2>
          </div>
          <span className="sample-label">Conteúdo demonstrativo</span>
        </div>
        <div className="testimonials-grid">
          {testimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.name}>
              <span className="quote-mark" aria-hidden="true">
                “
              </span>
              <p className="testimonial-quote">{testimonial.quote}</p>
              <div className="testimonial-author">
                <span className="testimonial-avatar" aria-hidden="true">
                  <testimonial.avatar size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>
                  <strong>{testimonial.name}</strong>
                  <small>Relato de exemplo</small>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {finderOpen && (
        <PetFinderFilterModal
          category={category}
          status={status}
          filters={advancedFilters}
          onApply={applyFinderFilters}
          onClear={clearAllFilters}
          onClose={() => setFinderOpen(false)}
        />
      )}
    </main>
  );
}
