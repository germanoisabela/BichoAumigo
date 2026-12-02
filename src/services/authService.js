import { ACCOUNT_TYPES } from '../constants/accountTypes';
import { supabase } from '../supabase';

const AUTH_ERROR_MESSAGES = {
  invalid_credentials: 'E-mail ou senha incorretos. Confira os dados e tente novamente.',
  email_not_confirmed:
    'Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada.',
  user_already_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  provider_disabled:
    'O login com Google ainda não está configurado. Tente entrar com e-mail e senha.',
  weak_password: 'A senha é muito fraca. Use pelo menos 8 caracteres, com letras e números.',
  signup_disabled: 'O cadastro está desativado no momento. Tente novamente mais tarde.',
  over_email_send_rate_limit: 'Muitos e-mails enviados em pouco tempo. Aguarde alguns minutos.',
  over_request_rate_limit: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos.',
  otp_expired: 'O link expirou. Solicite um novo e-mail.',
  same_password: 'A nova senha precisa ser diferente da anterior.',
};

export function getAuthErrorMessage(error) {
  return (
    AUTH_ERROR_MESSAGES[error?.code] ??
    'Não foi possível concluir a operação. Tente novamente em instantes.'
  );
}

// Sessão salva pelo Supabase no navegador (restaurada ao abrir o site).
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

// Avisa quando o usuário entra, sai ou renova a sessão.
export function subscribeToAuthChanges(onChange) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    onChange(event, session);
  });

  return () => data.subscription.unsubscribe();
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data.session;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/entrar`,
    },
  });

  if (error) throw error;
  return data;
}

// Cria a conta no Supabase Auth. O trigger public.handle_new_user() cria a
// linha em public.usuarios e a PF/PJ com os metadados enviados aqui.
// Se a confirmação de e-mail estiver ligada, `session` vem nulo.
export async function register({
  accountType,
  name,
  email,
  password,
  documento,
  mobile,
  phone,
  birthDate,
  gender,
}) {
  const isOrganization = accountType === ACCOUNT_TYPES.ENTITY;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/entrar`,
      data: {
        tipo_conta: isOrganization ? 'JURIDICA' : 'INDIVIDUAL',
        nome: name,
        documento: documento || null,
        telefone: mobile || phone || null,
        data_nascimento: birthDate || null,
        genero: gender || null,
      },
    },
  });

  if (error) throw error;

  // Com a confirmação de e-mail ativa, o Supabase não revela que o e-mail já
  // existe: devolve um usuário sem identidades. Transformamos isso em erro
  // para a tela de cadastro avisar a pessoa.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    const duplicateError = new Error('Já existe uma conta com este e-mail.');
    duplicateError.code = 'user_already_exists';
    throw duplicateError;
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/redefinir-senha`,
  });

  if (error) throw error;
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
