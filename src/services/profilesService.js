import { OWNER_TYPES } from '../constants/accountTypes';
import { supabase } from '../supabase';
import { normalizeBrazilPhone } from '../utils/phone';

// O Supabase devolve relação 1:1 como objeto e 1:N como array. Esta função
// aceita os dois formatos para não depender do detalhe da consulta.
function first(value) {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function mainPhoto(photos) {
  if (!Array.isArray(photos) || photos.length === 0) return null;

  return (
    [...photos].sort((a, b) => Number(b.foto_principal) - Number(a.foto_principal))[0]?.url_foto ??
    null
  );
}

// Converte a linha de public.usuarios (com os dados de PF/PJ e foto) no mesmo
// formato de responsável usado pelas telas.
export function mapProfileRow(row) {
  const isOrganization = row.tipo_conta === 'JURIDICA';
  const pf = first(row.usuarios_pf);
  const pj = first(row.usuarios_pj);
  const name = isOrganization
    ? pj?.nome_fantasia?.trim() || pj?.razao_social?.trim() || 'Instituição'
    : [pf?.nome, pf?.sobrenome].filter(Boolean).join(' ').trim() || 'Responsável';

  return {
    id: row.id_usuario,
    type: isOrganization ? OWNER_TYPES.ORGANIZATION : OWNER_TYPES.USER,
    name,
    description: isOrganization ? 'Organização de proteção animal' : 'Protetor independente',
    location: 'Localização não informada',
    image: mainPhoto(row.fotos_usuario),
    about: row.biografia ?? '',
    whatsappNumber: normalizeBrazilPhone(row.telefone),
    email: row.email,
    genero: pf?.genero ?? null,
    dataNascimento: pf?.data_nascimento ?? null,
  };
}

// Busca o perfil vinculado à conta do Supabase Auth. O RLS de usuarios só
// permite ler a própria linha, então esta consulta serve para o usuário logado.
export async function getProfileByAuthUserId(authUserId) {
  if (!authUserId) return null;

  const { data, error } = await supabase
    .from('usuarios')
    .select(
      `
        id_usuario,
        tipo_conta,
        email,
        telefone,
        biografia,
        usuarios_pf (nome, sobrenome, genero, data_nascimento),
        usuarios_pj (razao_social, nome_fantasia),
        fotos_usuario (url_foto, foto_principal)
      `,
    )
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (error) throw error;
  return data ? mapProfileRow(data) : null;
}
