import { Heart, House, Stethoscope } from 'lucide-react';
import { CATEGORIES } from './categories';
import { ALL } from './filters';
import { PET_STATUS } from './petStatuses';

// Espécies aceitas no cadastro: as mesmas categorias da Home, sem o "Todos".
export const PET_SPECIES = CATEGORIES.filter((item) => item.name !== ALL).map((item) => ({
  value: item.name,
  label: item.label,
}));

export const PET_SEXES = [
  { value: 'Macho', label: 'Macho' },
  { value: 'Fêmea', label: 'Fêmea' },
];

export const PET_SIZES = [
  { value: 'Pequeno', label: 'Pequeno', hint: 'até 10 kg' },
  { value: 'Médio', label: 'Médio', hint: '10 a 25 kg' },
  { value: 'Grande', label: 'Grande', hint: 'acima de 25 kg' },
];

// Situações já usadas no catálogo e no banco (evita inventar status novos).
export const PET_STATUS_OPTIONS = [
  {
    value: PET_STATUS.AVAILABLE,
    label: 'Disponível para adoção',
    description: 'Está pronto para conhecer uma nova família.',
    icon: Heart,
  },
  {
    value: PET_STATUS.RECOVERING,
    label: 'Em recuperação',
    description: 'Precisa de cuidados antes de ser adotado.',
    icon: Stethoscope,
  },
  {
    value: PET_STATUS.UNAVAILABLE,
    label: 'Indisponível',
    description: 'Já foi adotado ou não está disponível agora.',
    icon: House,
  },
];

export const PET_HEALTH_OPTIONS = [
  'Vacinado',
  'Castrado',
  'Vermifugado',
  'Microchipado',
  'Necessidades especiais',
];

// Sugestões para o campo de raça. A pessoa ainda pode digitar outra raça.
export const PET_BREED_SUGGESTIONS = {
  Cachorro: [
    'SRD - Sem Raça Definida',
    'Labrador Retriever',
    'Golden Retriever',
    'Poodle',
    'Bulldog Francês',
    'Shih Tzu',
    'Pastor Alemão',
    'Pinscher',
    'Yorkshire',
    'Maltês',
  ],
  Gato: [
    'SRD - Sem Raça Definida',
    'Siamês',
    'Persa',
    'Maine Coon',
    'Angorá',
    'Bengal',
    'Ragdoll',
  ],
  Ave: ['SRD - Sem Raça Definida', 'Calopsita', 'Periquito', 'Papagaio', 'Canário', 'Agapornis'],
  Peixe: ['SRD - Sem Raça Definida', 'Betta', 'Guppy', 'Neon', 'Acará', 'Kinguio'],
  Outros: ['SRD - Sem Raça Definida'],
};

export const MAX_PET_PHOTOS = 6;
export const MAX_PET_PHOTO_SIZE = 5 * 1024 * 1024;
export const MIN_DESCRIPTION_LENGTH = 30;
export const MAX_DESCRIPTION_LENGTH = 1500;
export const MAX_AGE_YEARS = 40;
export const MAX_AGE_MONTHS = MAX_AGE_YEARS * 12;
