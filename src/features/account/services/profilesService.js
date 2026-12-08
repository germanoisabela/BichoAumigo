import { OWNER_TYPES } from '../../../shared/constants/accountTypes';
import { supabase } from '../../../shared/lib/supabase';
import { normalizeBrazilPhone } from '../../../shared/utils/phone';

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

function mapAddressRow(row) {
  const address = first(row?.enderecos);
  if (!address) return null;

  return {
    id: address.id_endereco,
    cep: address.cep?.trim() ?? '',
    street: address.logradouro ?? '',
    neighborhood: address.bairro ?? '',
    city: address.cidade ?? '',
    state: address.estado?.trim() ?? '',
    number: row.numero ?? '',
    complement: row.complemento ?? '',
  };
}

function mapIndividualName(profile) {
  const name = profile?.nome?.trim() ?? '';
  const surname = profile?.sobrenome?.trim() ?? '';
  const nameAlreadyIncludesSurname =
    surname && name.toLowerCase().endsWith(` ${surname.toLowerCase()}`);

  return (
    [name, nameAlreadyIncludesSurname ? '' : surname].filter(Boolean).join(' ') || 'Responsável'
  );
}

// Converte a linha de public.usuarios (com os dados de PF/PJ e foto) no mesmo
// formato de responsável usado pelas telas.
export function mapProfileRow(row) {
  const isOrganization = row.tipo_conta === 'JURIDICA';
  const pf = first(row.usuarios_pf);
  const pj = first(row.usuarios_pj);
  const address = mapAddressRow(row.address);
  const name = isOrganization
    ? pj?.nome_fantasia?.trim() || pj?.razao_social?.trim() || 'Instituição'
    : mapIndividualName(pf);

  return {
    id: row.id_usuario,
    type: isOrganization ? OWNER_TYPES.ORGANIZATION : OWNER_TYPES.USER,
    name,
    document: row.documento ?? '',
    description: isOrganization ? 'Organização de proteção animal' : 'Protetor independente',
    location: address
      ? [address.neighborhood, [address.city, address.state].filter(Boolean).join(' / ')]
          .filter(Boolean)
          .join(', ')
      : 'Localização não informada',
    image: mainPhoto(row.fotos_usuario),
    about: row.biografia ?? '',
    whatsappNumber: normalizeBrazilPhone(row.telefone),
    phone: row.telefone ?? '',
    email: row.email,
    address,
    organizationLegalName: pj?.razao_social ?? '',
    genero: pf?.genero ?? null,
    dataNascimento: pf?.data_nascimento ?? null,
    role: row.role === 'admin' || row.perfil_acesso === 'ADMIN' ? 'admin' : 'usuario',
    active: row.ativo !== false,
    verificationStatus: row.status_verificacao ?? 'pendente',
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
        perfil_acesso,
        role,
        ativo,
        status_verificacao,
        email,
        documento,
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
  if (!data) return null;

  const { data: addressRows, error: addressError } = await supabase
    .from('usuario_enderecos')
    .select(
      `
        numero,
        complemento,
        e_principal,
        enderecos (id_endereco, cep, logradouro, bairro, cidade, estado)
      `,
    )
    .eq('id_usuario', data.id_usuario)
    .order('e_principal', { ascending: false })
    .limit(1);

  if (addressError) throw addressError;

  return mapProfileRow({ ...data, address: addressRows?.[0] ?? null });
}

export async function saveOwnProfile({ profileId, name, surname, phone, about, address }) {
  const hasAddress = Object.values(address).some((value) => String(value ?? '').trim() !== '');
  const { error } = await supabase.rpc('save_own_profile', {
    p_id_usuario: profileId,
    p_nome: name.trim(),
    p_sobrenome: surname.trim(),
    p_telefone: phone.replace(/\D/g, ''),
    p_biografia: about.trim(),
    p_has_address: hasAddress,
    p_cep: address.cep.replace(/\D/g, ''),
    p_logradouro: address.street.trim(),
    p_bairro: address.neighborhood.trim(),
    p_cidade: address.city.trim(),
    p_estado: address.state.trim().toUpperCase(),
    p_numero: address.number.trim(),
    p_complemento: address.complement.trim(),
  });

  if (error) throw error;
}

function avatarExtension(file) {
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
}

function avatarPathFromUrl(url, authUserId) {
  if (!url) return null;

  try {
    const pathname = new URL(url).pathname;
    const storagePrefix = '/storage/v1/object/public/avatars/';
    const prefixIndex = pathname.indexOf(storagePrefix);
    if (prefixIndex === -1) return null;

    const path = decodeURIComponent(pathname.slice(prefixIndex + storagePrefix.length));
    return path.startsWith(`${authUserId}/`) ? path : null;
  } catch (error) {
    console.warn('O endereço do avatar anterior não pôde ser interpretado.', error);
    return null;
  }
}

export async function uploadProfileAvatar({ profileId, authUserId, file }) {
  const numericProfileId = Number(profileId);
  if (!Number.isSafeInteger(numericProfileId) || numericProfileId <= 0 || !authUserId) {
    throw new Error('Não foi possível identificar a conta para salvar a foto.');
  }
  if (!file || !avatarExtension(file) || file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error('Escolha uma imagem JPG, PNG ou WebP de até 5 MB.');
  }

  const { data: currentPhotos, error: lookupError } = await supabase
    .from('fotos_usuario')
    .select('id_foto, url_foto')
    .eq('id_usuario', numericProfileId)
    .eq('foto_principal', true)
    .order('data_cadastro', { ascending: false })
    .limit(1);

  if (lookupError) throw lookupError;

  const currentPhoto = currentPhotos?.[0] ?? null;
  const extension = avatarExtension(file);
  const randomId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  const path = `${authUserId}/profile/${randomId}.${extension}`;
  const storage = supabase.storage.from('avatars');
  const { error: uploadError } = await storage.upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) throw uploadError;

  const publicUrl = storage.getPublicUrl(path).data.publicUrl;
  const imageUrl = `${publicUrl}?v=${Date.now()}`;
  const photoMutation = currentPhoto
    ? supabase
        .from('fotos_usuario')
        .update({ url_foto: imageUrl })
        .eq('id_foto', currentPhoto.id_foto)
    : supabase.from('fotos_usuario').insert({
        id_usuario: numericProfileId,
        url_foto: imageUrl,
        foto_principal: true,
      });
  const { error: photoError } = await photoMutation;

  if (photoError) {
    const { error: cleanupError } = await storage.remove([path]);
    if (cleanupError) console.error('Não foi possível remover o avatar temporário.', cleanupError);
    throw photoError;
  }

  const oldPath = avatarPathFromUrl(currentPhoto?.url_foto, authUserId);
  if (oldPath && oldPath !== path) {
    const { error: cleanupError } = await storage.remove([oldPath]);
    if (cleanupError) {
      console.error('Não foi possível remover o avatar anterior.', cleanupError);
      return { cleanupWarning: 'A foto anterior não pôde ser removida do armazenamento.' };
    }
  }

  return { cleanupWarning: '' };
}
