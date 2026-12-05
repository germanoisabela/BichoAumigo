import {
  MAX_AGE_MONTHS,
  MAX_DESCRIPTION_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  PET_BREED_SUGGESTIONS,
  PET_HEALTH_OPTIONS,
  PET_SEXES,
  PET_SIZES,
  PET_SPECIES,
  PET_STATUS_OPTIONS,
} from '../constants/petForm';
import { PET_STATUS } from '../constants/petStatuses';

const SPECIES_VALUES = new Set(PET_SPECIES.map((item) => item.value));
const SEX_VALUES = new Set(PET_SEXES.map((item) => item.value));
const SIZE_VALUES = new Set(PET_SIZES.map((item) => item.value));
const STATUS_VALUES = new Set(PET_STATUS_OPTIONS.map((item) => item.value));
const HEALTH_VALUES = new Set(PET_HEALTH_OPTIONS);

// Valores iniciais do formulário. Mantenha os nomes iguais aos usados nas telas.
export const EMPTY_PET_FORM = {
  name: '',
  species: '',
  breed: '',
  sex: '',
  ageValue: '',
  ageUnit: 'anos',
  size: '',
  status: PET_STATUS.AVAILABLE,
  description: '',
  health: [],
  neighborhood: '',
  city: '',
  state: '',
  sponsorshipEnabled: false,
  pixKey: '',
  needs: [],
};

export function breedSuggestions(species) {
  return PET_BREED_SUGGESTIONS[species] ?? [];
}

// Converte "2 anos" ou "8 meses" em uma data aproximada de nascimento.
export function approximateBirthDate(ageValue, ageUnit) {
  const value = Number(ageValue);
  if (!Number.isInteger(value) || value <= 0) return null;

  const months = ageUnit === 'meses' ? value : value * 12;
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - months);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatLocation(values) {
  const neighborhood = values.neighborhood.trim();
  const city = values.city.trim();
  const state = values.state.trim().toUpperCase();
  const cityState = [city, state].filter(Boolean).join(' - ');

  return [neighborhood, cityState].filter(Boolean).join(' · ') || null;
}

export function validatePetForm(values, photos) {
  const errors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Informe o nome do animal.';
  else if (name.length < 2) errors.name = 'Use pelo menos 2 caracteres.';
  else if (name.length > 100) errors.name = 'O nome pode ter no máximo 100 caracteres.';

  if (!SPECIES_VALUES.has(values.species)) errors.species = 'Selecione a espécie.';
  if (values.breed.trim().length > 100) errors.breed = 'A raça pode ter no máximo 100 caracteres.';
  if (!SEX_VALUES.has(values.sex)) errors.sex = 'Selecione o sexo.';
  if (!SIZE_VALUES.has(values.size)) errors.size = 'Selecione o porte.';
  if (!STATUS_VALUES.has(values.status)) errors.status = 'Escolha a situação do animal.';

  if (values.ageValue !== '') {
    const age = Number(values.ageValue);
    const max = values.ageUnit === 'meses' ? MAX_AGE_MONTHS : MAX_AGE_MONTHS / 12;

    if (!Number.isInteger(age) || age < 1) {
      errors.ageValue = 'Informe uma idade válida em números inteiros.';
    } else if (age > max) {
      errors.ageValue = `A idade máxima é ${max} ${values.ageUnit}.`;
    }
  }

  const description = values.description.trim();
  if (!description) errors.description = 'Conte um pouco sobre o animal.';
  else if (description.length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Escreva pelo menos ${MIN_DESCRIPTION_LENGTH} caracteres.`;
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Use no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }

  if (!Array.isArray(values.health) || values.health.some((item) => !HEALTH_VALUES.has(item))) {
    errors.health = 'Selecione apenas os cuidados da lista.';
  }

  if (values.neighborhood.trim().length > 80) {
    errors.neighborhood = 'Use no máximo 80 caracteres.';
  }
  if (values.city.trim().length > 80) errors.city = 'Use no máximo 80 caracteres.';
  if (values.state.trim() && !/^[A-Za-z]{2}$/.test(values.state.trim())) {
    errors.state = 'Use a sigla do estado com 2 letras (ex.: SP).';
  }

  if (!photos.length) errors.photos = 'Adicione pelo menos uma foto do animal.';

  return errors;
}

// Objeto limpo que pode ser enviado para o Supabase (e também para uma API REST).
export function buildPetPayload(values, photos, owner) {
  return {
    ownerId: owner?.id ?? null,
    name: values.name.trim(),
    species: values.species,
    breed: values.breed.trim() || null,
    sex: values.sex,
    age: values.ageValue
      ? {
          value: Number(values.ageValue),
          unit: values.ageUnit,
        }
      : null,
    birthDate: approximateBirthDate(values.ageValue, values.ageUnit),
    size: values.size,
    status: values.status,
    description: values.description.trim(),
    health: [...values.health],
    location: {
      neighborhood: values.neighborhood.trim() || null,
      city: values.city.trim() || null,
      state: values.state.trim().toUpperCase() || null,
      formatted: formatLocation(values),
    },
    photos: photos.map((photo) => ({
      id: photo.id,
      name: photo.file.name,
      type: photo.file.type,
      size: photo.file.size,
      isCover: Boolean(photo.isCover),
    })),
  };
}

// Percentual simples usado na barra de progresso do cabeçalho.
export function calculatePetFormCompletion(values, photos) {
  const checks = [
    values.name.trim().length >= 2,
    Boolean(values.species),
    Boolean(values.sex),
    Boolean(values.size),
    Boolean(values.status),
    values.description.trim().length >= MIN_DESCRIPTION_LENGTH,
    photos.length > 0,
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
