import {
  ACCOUNT_TYPE_LABELS,
  ADMIN_PET_STATUS,
  OWNER_TYPE_LABELS,
  PET_SEX_LABELS,
  PET_SIZE_LABELS,
  USER_ROLE_LABELS,
  VERIFICATION_STATUS,
} from '../constants/admin';
import { supabase } from '../../../shared/lib/supabase';

// O Supabase devolve relação 1:1 como objeto e 1:N como array.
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

function userDisplayName(row) {
  if (!row) return 'Responsável';

  const isOrganization = row.tipo_conta === 'JURIDICA';
  const pf = first(row.usuarios_pf);
  const pj = first(row.usuarios_pj);

  if (isOrganization) {
    return pj?.nome_fantasia?.trim() || pj?.razao_social?.trim() || 'Instituição';
  }

  return [pf?.nome, pf?.sobrenome].filter(Boolean).join(' ').trim() || 'Responsável';
}

function userLocation(row) {
  const addressLink = first(row?.usuario_enderecos);
  const address = first(addressLink?.enderecos);

  if (!address) return 'Localização não informada';

  return (
    [address.bairro, [address.cidade, address.estado].filter(Boolean).join(' / ')]
      .filter(Boolean)
      .join(', ') || 'Localização não informada'
  );
}

function ownerSummary(row) {
  if (!row) return null;

  return {
    id: row.id_usuario,
    name: userDisplayName(row),
    email: row.email ?? '',
    phone: row.telefone ?? '',
    type: row.tipo_conta === 'JURIDICA' ? 'ONG' : 'Protetor',
  };
}

function mapAdminOwner(row, petCount) {
  const status = row.status_verificacao ?? 'pendente';
  const isOrganization = row.tipo_conta === 'JURIDICA';

  return {
    id: row.id_usuario,
    accountType: row.tipo_conta,
    type: isOrganization ? OWNER_TYPE_LABELS.JURIDICA : OWNER_TYPE_LABELS.INDIVIDUAL,
    name: userDisplayName(row),
    email: row.email ?? '',
    phone: row.telefone ?? '',
    document: row.documento ?? '',
    about: row.biografia ?? '',
    image: mainPhoto(row.fotos_usuario),
    location: userLocation(row),
    petCount,
    status,
    statusLabel: VERIFICATION_STATUS[status]?.label ?? status,
    statusTone: VERIFICATION_STATUS[status]?.tone ?? 'neutral',
    role: row.role === 'admin' ? 'admin' : 'usuario',
    active: row.ativo !== false,
    createdAt: row.data_cadastro,
    verifiedAt: row.verificado_em,
    verificationReason: row.motivo_verificacao ?? '',
  };
}

function mapAdminUser(row) {
  const isAdmin = row.role === 'admin';
  const accountTypeLabel = ACCOUNT_TYPE_LABELS[row.tipo_conta] ?? 'Pessoa física';

  return {
    id: row.id_usuario,
    accountType: row.tipo_conta,
    accountTypeLabel,
    name: userDisplayName(row),
    email: row.email ?? '',
    phone: row.telefone ?? '',
    document: row.documento ?? '',
    image: mainPhoto(row.fotos_usuario),
    role: isAdmin ? 'admin' : 'usuario',
    roleLabel: isAdmin ? USER_ROLE_LABELS.admin : USER_ROLE_LABELS.usuario,
    active: row.ativo !== false,
    verificationStatus: row.status_verificacao ?? 'pendente',
    createdAt: row.data_cadastro,
  };
}

function mapAdminPet(row) {
  const owner = ownerSummary(row.usuarios);
  const species = first(row.especies);
  const breed = first(row.racas);
  const photos = Array.isArray(row.fotos_pet)
    ? [...row.fotos_pet].sort(
        (a, b) =>
          Number(b.foto_principal) - Number(a.foto_principal) ||
          new Date(a.data_cadastro).getTime() - new Date(b.data_cadastro).getTime(),
      )
    : [];
  const status = ADMIN_PET_STATUS[row.status_pet] ?? {
    label: row.status_pet,
    tone: 'neutral',
  };

  return {
    id: row.id_pet,
    ownerId: row.id_usuario,
    name: row.nome,
    statusDb: row.status_pet,
    statusLabel: status.label,
    statusTone: status.tone,
    speciesId: row.id_especie,
    species: species?.nome_especie ?? 'Espécie não informada',
    breedId: row.id_raca,
    breed: breed?.nome_raca ?? row.raca_texto ?? 'Sem raça definida',
    sex: row.sexo,
    sexLabel: PET_SEX_LABELS[row.sexo] ?? row.sexo,
    size: row.porte,
    sizeLabel: PET_SIZE_LABELS[row.porte] ?? row.porte,
    birthDate: row.data_nascimento_aproximada,
    description: row.descricao ?? '',
    health: Array.isArray(row.saude) ? row.saude.filter(Boolean) : [],
    neighborhood: row.bairro ?? '',
    city: row.cidade ?? '',
    state: row.estado ?? '',
    racaTexto: row.raca_texto ?? '',
    location:
      [row.bairro, [row.cidade, row.estado].filter(Boolean).join(' / ')]
        .filter(Boolean)
        .join(', ') || 'Localização não informada',
    sponsorshipEnabled: Boolean(row.aceita_apadrinhamento),
    pixKey: row.chave_pix ?? '',
    hidden: Boolean(row.oculto),
    hiddenAt: row.ocultado_em,
    hiddenReason: row.motivo_ocultacao ?? '',
    createdAt: row.data_cadastro,
    image: photos.find((photo) => photo.foto_principal)?.url_foto ?? photos[0]?.url_foto ?? null,
    photos: photos.map((photo) => photo.url_foto).filter(Boolean),
    owner,
  };
}

function mapRecentPet(row) {
  const status = ADMIN_PET_STATUS[row.status_pet] ?? {
    label: row.status_pet,
    tone: 'neutral',
  };

  return {
    id: row.id_pet,
    name: row.nome,
    statusLabel: status.label,
    statusTone: status.tone,
    hidden: Boolean(row.oculto),
    createdAt: row.data_cadastro,
    ownerName: userDisplayName(row.usuarios),
  };
}

function mapPendingOwner(row) {
  return {
    id: row.id_usuario,
    name: userDisplayName(row),
    email: row.email ?? '',
    createdAt: row.data_cadastro,
  };
}

async function countRows(table, configure) {
  let query = supabase.from(table).select('*', { count: 'exact', head: true });
  if (configure) query = configure(query);

  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function getAdminDashboardData() {
  const [
    petsTotal,
    petsAvailable,
    petsAdopted,
    petsRecovering,
    petsHidden,
    ownersTotal,
    ongsTotal,
    protectorsTotal,
    pendingVerifications,
    usersTotal,
    adminsTotal,
    sponsorshipsTotal,
    recentPetsResult,
    pendingOwnersResult,
  ] = await Promise.all([
    countRows('pets'),
    countRows('pets', (query) => query.eq('status_pet', 'DISPONIVEL')),
    countRows('pets', (query) => query.eq('status_pet', 'ADOTADO')),
    countRows('pets', (query) => query.eq('status_pet', 'EM_RECUPERACAO')),
    countRows('pets', (query) => query.eq('oculto', true)),
    countRows('usuarios', (query) =>
      query.in('tipo_conta', ['INDIVIDUAL', 'JURIDICA']).neq('role', 'admin'),
    ),
    countRows('usuarios', (query) => query.eq('tipo_conta', 'JURIDICA').neq('role', 'admin')),
    countRows('usuarios', (query) => query.eq('tipo_conta', 'INDIVIDUAL').neq('role', 'admin')),
    countRows('usuarios', (query) =>
      query.eq('tipo_conta', 'JURIDICA').eq('status_verificacao', 'pendente').neq('role', 'admin'),
    ),
    countRows('usuarios'),
    countRows('usuarios', (query) => query.eq('role', 'admin')),
    countRows('apadrinhamentos'),
    supabase
      .from('pets')
      .select(
        `
          id_pet,
          nome,
          status_pet,
          data_cadastro,
          oculto,
          usuarios!pets_id_usuario_fkey (
            id_usuario,
            tipo_conta,
            usuarios_pf (nome, sobrenome),
            usuarios_pj (nome_fantasia, razao_social)
          )
        `,
      )
      .order('data_cadastro', { ascending: false })
      .limit(6),
    supabase
      .from('usuarios')
      .select(
        `
          id_usuario,
          tipo_conta,
          email,
          data_cadastro,
          usuarios_pf (nome, sobrenome),
          usuarios_pj (nome_fantasia, razao_social)
        `,
      )
      .eq('tipo_conta', 'JURIDICA')
      .eq('status_verificacao', 'pendente')
      .neq('role', 'admin')
      .order('data_cadastro', { ascending: true })
      .limit(5),
  ]);

  if (recentPetsResult.error) throw recentPetsResult.error;
  if (pendingOwnersResult.error) throw pendingOwnersResult.error;

  return {
    pets: {
      total: petsTotal,
      available: petsAvailable,
      adopted: petsAdopted,
      recovering: petsRecovering,
      hidden: petsHidden,
    },
    owners: {
      total: ownersTotal,
      ongs: ongsTotal,
      protectors: protectorsTotal,
      pending: pendingVerifications,
    },
    users: {
      total: usersTotal,
      admins: adminsTotal,
    },
    sponsorships: {
      total: sponsorshipsTotal,
    },
    recentPets: (recentPetsResult.data ?? []).map(mapRecentPet),
    pendingOwners: (pendingOwnersResult.data ?? []).map(mapPendingOwner),
  };
}

export async function listAdminOwners() {
  const [ownersResult, petsResult] = await Promise.all([
    supabase
      .from('usuarios')
      .select(
        `
          id_usuario,
          tipo_conta,
          role,
          ativo,
          status_verificacao,
          verificado_em,
          motivo_verificacao,
          email,
          telefone,
          documento,
          biografia,
          data_cadastro,
          usuarios_pf (nome, sobrenome),
          usuarios_pj (razao_social, nome_fantasia),
          fotos_usuario (url_foto, foto_principal),
          usuario_enderecos (
            numero,
            complemento,
            e_principal,
            enderecos (bairro, cidade, estado)
          )
        `,
      )
      .in('tipo_conta', ['INDIVIDUAL', 'JURIDICA'])
      .order('data_cadastro', { ascending: false })
      .order('e_principal', { referencedTable: 'usuario_enderecos', ascending: false }),
    supabase.from('pets').select('id_usuario'),
  ]);

  if (ownersResult.error) throw ownersResult.error;
  if (petsResult.error) throw petsResult.error;

  const petCounts = new Map();
  for (const pet of petsResult.data ?? []) {
    petCounts.set(pet.id_usuario, (petCounts.get(pet.id_usuario) ?? 0) + 1);
  }

  return (ownersResult.data ?? []).map((row) =>
    mapAdminOwner(row, petCounts.get(row.id_usuario) ?? 0),
  );
}

export async function listAdminUsers() {
  const { data, error } = await supabase
    .from('usuarios')
    .select(
      `
        id_usuario,
        tipo_conta,
        role,
        ativo,
        status_verificacao,
        email,
        telefone,
        documento,
        data_cadastro,
        usuarios_pf (nome, sobrenome),
        usuarios_pj (razao_social, nome_fantasia),
        fotos_usuario (url_foto, foto_principal)
      `,
    )
    .order('data_cadastro', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapAdminUser);
}

export async function listAdminPets() {
  const { data, error } = await supabase
    .from('pets')
    .select(
      `
        id_pet,
        id_usuario,
        id_especie,
        id_raca,
        nome,
        sexo,
        data_nascimento_aproximada,
        porte,
        descricao,
        status_pet,
        data_cadastro,
        raca_texto,
        saude,
        bairro,
        cidade,
        estado,
        aceita_apadrinhamento,
        chave_pix,
        oculto,
        ocultado_em,
        motivo_ocultacao,
        especies (id_especie, nome_especie),
        racas (id_raca, nome_raca),
        usuarios!pets_id_usuario_fkey (
          id_usuario,
          tipo_conta,
          email,
          telefone,
          usuarios_pf (nome, sobrenome),
          usuarios_pj (razao_social, nome_fantasia)
        ),
        fotos_pet (id_foto, url_foto, foto_principal, data_cadastro)
      `,
    )
    .order('data_cadastro', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapAdminPet);
}

export async function listAdminCatalog() {
  const [speciesResult, breedsResult, petsResult] = await Promise.all([
    supabase.from('especies').select('id_especie, nome_especie').order('nome_especie'),
    supabase
      .from('racas')
      .select('id_raca, id_especie, nome_raca, especies (nome_especie)')
      .order('nome_raca'),
    supabase.from('pets').select('id_especie'),
  ]);

  if (speciesResult.error) throw speciesResult.error;
  if (breedsResult.error) throw breedsResult.error;
  if (petsResult.error) throw petsResult.error;

  const petsBySpecies = new Map();
  for (const pet of petsResult.data ?? []) {
    petsBySpecies.set(pet.id_especie, (petsBySpecies.get(pet.id_especie) ?? 0) + 1);
  }

  return {
    species: (speciesResult.data ?? []).map((row) => ({
      id: row.id_especie,
      name: row.nome_especie,
    })),
    petsBySpecies: Object.fromEntries(petsBySpecies),
    breeds: (breedsResult.data ?? []).map((row) => ({
      id: row.id_raca,
      speciesId: row.id_especie,
      name: row.nome_raca,
      speciesName: first(row.especies)?.nome_especie ?? '',
    })),
  };
}

export async function setOwnerVerification({ ownerId, status, reason = '' }) {
  const { error } = await supabase.rpc('admin_set_verification', {
    p_id_usuario: Number(ownerId),
    p_status: status,
    p_motivo: reason,
  });

  if (error) throw error;
}

export async function setUserRole({ userId, role }) {
  const { error } = await supabase.rpc('admin_set_user_role', {
    p_id_usuario: Number(userId),
    p_role: role,
  });

  if (error) throw error;
}

export async function setUserActive({ userId, active }) {
  const { error } = await supabase.rpc('admin_set_user_active', {
    p_id_usuario: Number(userId),
    p_ativo: Boolean(active),
  });

  if (error) throw error;
}

export async function setPetHidden({ petId, hidden, reason = '' }) {
  const { error } = await supabase.rpc('admin_set_pet_hidden', {
    p_id_pet: Number(petId),
    p_oculto: Boolean(hidden),
    p_motivo: reason,
  });

  if (error) throw error;
}

export async function updateAdminPet({ petId, values }) {
  const numericPetId = Number(petId);
  if (!Number.isSafeInteger(numericPetId) || numericPetId <= 0) {
    throw new Error('Animal inválido.');
  }

  const payload = {};
  const allowedStatuses = new Set(Object.keys(ADMIN_PET_STATUS));
  const allowedSizes = new Set(Object.keys(PET_SIZE_LABELS));
  const allowedSexes = new Set(Object.keys(PET_SEX_LABELS));

  if ('nome' in values) {
    const name = String(values.nome ?? '').trim();
    if (name.length < 2) throw new Error('O nome precisa ter pelo menos 2 caracteres.');
    payload.nome = name;
  }

  if ('descricao' in values) payload.descricao = String(values.descricao ?? '').trim();

  if ('status_pet' in values) {
    if (!allowedStatuses.has(values.status_pet)) throw new Error('Status inválido.');
    payload.status_pet = values.status_pet;
  }

  if ('id_especie' in values) {
    const speciesId = Number(values.id_especie);
    if (!Number.isSafeInteger(speciesId) || speciesId <= 0) {
      throw new Error('Espécie inválida.');
    }
    payload.id_especie = speciesId;
  }

  if ('raca_texto' in values) {
    payload.raca_texto = String(values.raca_texto ?? '').trim() || null;
  }

  if ('porte' in values) {
    if (!allowedSizes.has(values.porte)) throw new Error('Porte inválido.');
    payload.porte = values.porte;
  }

  if ('sexo' in values) {
    if (!allowedSexes.has(values.sexo)) throw new Error('Sexo inválido.');
    payload.sexo = values.sexo;
  }

  if ('bairro' in values) payload.bairro = String(values.bairro ?? '').trim() || null;
  if ('cidade' in values) payload.cidade = String(values.cidade ?? '').trim() || null;
  if ('estado' in values) {
    payload.estado =
      String(values.estado ?? '')
        .trim()
        .toUpperCase()
        .slice(0, 2) || null;
  }

  // Ao trocar espécie ou raça textual, desvincula a raça antiga para não
  // manter uma combinação inválida entre id_raca e id_especie.
  if ('id_especie' in values || 'raca_texto' in values) payload.id_raca = null;

  if (Object.keys(payload).length === 0) {
    throw new Error('Nenhuma alteração foi informada.');
  }

  const { data, error } = await supabase
    .from('pets')
    .update(payload)
    .eq('id_pet', numericPetId)
    .select('id_pet')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Animal não encontrado.');
}

export async function createSpecies(name) {
  const trimmed = String(name ?? '').trim();
  if (trimmed.length < 2) throw new Error('Informe o nome da espécie.');

  const { data, error } = await supabase
    .from('especies')
    .insert({ nome_especie: trimmed })
    .select('id_especie, nome_especie')
    .single();

  if (error) throw error;
  return { id: data.id_especie, name: data.nome_especie };
}

export async function updateSpecies(id, name) {
  const numericId = Number(id);
  const trimmed = String(name ?? '').trim();
  if (!Number.isSafeInteger(numericId) || numericId <= 0) throw new Error('Espécie inválida.');
  if (trimmed.length < 2) throw new Error('Informe o nome da espécie.');

  const { data, error } = await supabase
    .from('especies')
    .update({ nome_especie: trimmed })
    .eq('id_especie', numericId)
    .select('id_especie, nome_especie')
    .single();

  if (error) throw error;
  return { id: data.id_especie, name: data.nome_especie };
}

export async function deleteSpecies(id) {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) throw new Error('Espécie inválida.');

  const { error } = await supabase.from('especies').delete().eq('id_especie', numericId);
  if (error) throw error;
}

export async function createBreed({ speciesId, name }) {
  const numericSpeciesId = Number(speciesId);
  const trimmed = String(name ?? '').trim();
  if (!Number.isSafeInteger(numericSpeciesId) || numericSpeciesId <= 0) {
    throw new Error('Selecione uma espécie.');
  }
  if (trimmed.length < 2) throw new Error('Informe o nome da raça.');

  const { data, error } = await supabase
    .from('racas')
    .insert({ id_especie: numericSpeciesId, nome_raca: trimmed })
    .select('id_raca, id_especie, nome_raca, especies (nome_especie)')
    .single();

  if (error) throw error;
  return {
    id: data.id_raca,
    speciesId: data.id_especie,
    name: data.nome_raca,
    speciesName: first(data.especies)?.nome_especie ?? '',
  };
}

export async function updateBreed({ id, speciesId, name }) {
  const numericId = Number(id);
  const numericSpeciesId = Number(speciesId);
  const trimmed = String(name ?? '').trim();
  if (!Number.isSafeInteger(numericId) || numericId <= 0) throw new Error('Raça inválida.');
  if (!Number.isSafeInteger(numericSpeciesId) || numericSpeciesId <= 0) {
    throw new Error('Selecione uma espécie.');
  }
  if (trimmed.length < 2) throw new Error('Informe o nome da raça.');

  const { data, error } = await supabase
    .from('racas')
    .update({ id_especie: numericSpeciesId, nome_raca: trimmed })
    .eq('id_raca', numericId)
    .select('id_raca, id_especie, nome_raca, especies (nome_especie)')
    .single();

  if (error) throw error;
  return {
    id: data.id_raca,
    speciesId: data.id_especie,
    name: data.nome_raca,
    speciesName: first(data.especies)?.nome_especie ?? '',
  };
}

export async function deleteBreed(id) {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) throw new Error('Raça inválida.');

  const { error } = await supabase.from('racas').delete().eq('id_raca', numericId);
  if (error) throw error;
}
