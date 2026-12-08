// Rótulos e opções usados exclusivamente pelo painel administrativo.

export const VERIFICATION_STATUS = {
  pendente: { label: 'Pendente', tone: 'warning' },
  verificado: { label: 'Verificada', tone: 'success' },
  suspenso: { label: 'Suspensa', tone: 'danger' },
};

export const VERIFICATION_FILTERS = [
  { value: 'todas', label: 'Todas' },
  { value: 'verificado', label: 'Verificadas' },
  { value: 'pendente', label: 'Pendentes' },
  { value: 'suspenso', label: 'Suspensas' },
];

export const OWNER_TYPE_LABELS = {
  INDIVIDUAL: 'Protetor',
  JURIDICA: 'ONG',
};

export const ACCOUNT_TYPE_LABELS = {
  INDIVIDUAL: 'Pessoa física',
  JURIDICA: 'ONG',
};

export const USER_ROLE_LABELS = {
  usuario: 'Usuário',
  admin: 'Admin',
};

export const ADMIN_PET_STATUS = {
  DISPONIVEL: { label: 'Disponível', tone: 'success' },
  EM_RECUPERACAO: { label: 'Em recuperação', tone: 'warning' },
  ADOTADO: { label: 'Adotado / Indisponível', tone: 'neutral' },
};

export const ADMIN_PET_STATUS_OPTIONS = [
  { value: 'DISPONIVEL', label: 'Disponível' },
  { value: 'EM_RECUPERACAO', label: 'Em recuperação' },
  { value: 'ADOTADO', label: 'Adotado / Indisponível' },
];

export const PET_SIZE_LABELS = {
  PEQUENO: 'Pequeno',
  MEDIO: 'Médio',
  GRANDE: 'Grande',
};

export const PET_SEX_LABELS = {
  MACHO: 'Macho',
  FEMEA: 'Fêmea',
};

export const ADMIN_PET_SIZE_OPTIONS = Object.entries(PET_SIZE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const ADMIN_PET_SEX_OPTIONS = Object.entries(PET_SEX_LABELS).map(([value, label]) => ({
  value,
  label,
}));
