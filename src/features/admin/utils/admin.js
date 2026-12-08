// Funções pequenas compartilhadas pelas telas do painel administrativo.

export function initialsFromName(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

export function normalizeAdminSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function formatAdminDate(value, options) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(
    'pt-BR',
    options ?? { day: '2-digit', month: 'short', year: 'numeric' },
  ).format(date);
}

export function formatAdminDateTime(value) {
  return formatAdminDate(value, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Traduz os erros mais comuns do Supabase em mensagens úteis para o painel.
export function describeAdminError(error, fallback = 'Não foi possível concluir a ação.') {
  const message = String(error?.message ?? '');

  if (error?.code === '42501' || /row-level security|permission denied/i.test(message)) {
    if (/administrador|próprio|proprio/i.test(message)) return message;
    return 'Sua conta não tem permissão para esta ação administrativa.';
  }

  if (/administrador|próprio|proprio|não encontrado|nao encontrado/i.test(message)) {
    return message;
  }

  if (error?.code === '23505') {
    return 'Já existe um registro com esse nome.';
  }

  if (error?.code === '23503') {
    return 'Este registro está em uso por outros dados e não pode ser removido.';
  }

  if (/failed to fetch|networkerror|network request failed/i.test(message)) {
    return 'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.';
  }

  return fallback;
}
