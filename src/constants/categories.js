import { Bird, Cat, Dog, Fish, PawPrint, Shapes } from 'lucide-react';
import { ALL } from './filters';

// Categorias mostradas na home.
// `name` é o valor guardado no animal (campo `type`); `label` é o texto mostrado ao visitante.
export const CATEGORIES = [
  {
    name: ALL,
    label: 'Todos',
    icon: PawPrint,
    slug: 'todos',
    title: 'Todos os animais',
    description: 'Explore os animais cadastrados por abrigos e protetores da comunidade.',
  },
  {
    name: 'Cachorro',
    label: 'Cães',
    icon: Dog,
    slug: 'caes',
    title: 'Cães',
    description: 'Conheça cães que estão esperando por uma família responsável.',
  },
  {
    name: 'Gato',
    label: 'Gatos',
    icon: Cat,
    slug: 'gatos',
    title: 'Gatos',
    description: 'Encontre um companheiro felino para receber carinho e cuidado.',
  },
  {
    name: 'Ave',
    label: 'Aves',
    icon: Bird,
    slug: 'aves',
    title: 'Aves',
    description: 'Veja as aves cadastradas por seus responsáveis na plataforma.',
  },
  {
    name: 'Peixe',
    label: 'Peixe',
    icon: Fish,
    slug: 'peixes',
    title: 'Peixes',
    description: 'Conheça os peixes que procuram um novo lar bem preparado.',
  },
  {
    name: 'Outros',
    label: 'Outros',
    icon: Shapes,
    slug: 'outros',
    title: 'Outros pets',
    description: 'Explore animais de outras espécies cadastrados na plataforma.',
  },
];
