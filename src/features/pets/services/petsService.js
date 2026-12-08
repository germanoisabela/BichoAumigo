import { PET_STATUS } from '../constants/petStatuses';
import { supabase } from '../../../shared/lib/supabase';
import { approximateBirthDate } from '../utils/petForm';
import { normalizeBrazilPhone } from '../../../shared/utils/phone';

const PET_STATUSES = {
  DISPONIVEL: 'Disponível',
  EM_RECUPERACAO: 'Em recuperação',
  ADOTADO: 'Indisponível',
};

const PET_SIZES = {
  PEQUENO: 'Pequeno',
  MEDIO: 'Médio',
  GRANDE: 'Grande',
};

// Valores usados no banco (enums em maiúsculas) a partir dos textos do formulário.
const PET_STATUS_TO_DB = {
  [PET_STATUS.AVAILABLE]: 'DISPONIVEL',
  [PET_STATUS.RECOVERING]: 'EM_RECUPERACAO',
  [PET_STATUS.UNAVAILABLE]: 'ADOTADO',
};
const PET_SEX_TO_DB = { Macho: 'MACHO', Fêmea: 'FEMEA' };
const PET_SIZE_TO_DB = { Pequeno: 'PEQUENO', Médio: 'MEDIO', Grande: 'GRANDE' };

const PET_PHOTO_BUCKET = 'pets';

function ageInMonths(value) {
  if (!value) return null;

  const birthDate = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  const today = new Date();
  if (Number.isNaN(birthDate.getTime()) || birthDate > today) return null;

  let months =
    (today.getFullYear() - birthDate.getFullYear()) * 12 + today.getMonth() - birthDate.getMonth();
  if (today.getDate() < birthDate.getDate()) months -= 1;
  return Math.max(months, 0);
}

function formatApproximateAge(value) {
  const months = ageInMonths(value);
  if (months === null) return null;
  if (months < 1) return 'Menos de 1 mês';
  if (months < 12) {
    return `Aproximadamente ${months} ${months === 1 ? 'mês' : 'meses'}`;
  }

  const years = Math.floor(months / 12);
  return `Aproximadamente ${years} ${years === 1 ? 'ano' : 'anos'}`;
}

function mapOwner(row) {
  const isOrganization = row.responsavel_tipo_conta === 'JURIDICA';

  return {
    id: row.id_usuario,
    type: isOrganization ? 'organization' : 'user',
    name: row.responsavel_nome,
    description: row.responsavel_descricao,
    location: row.responsavel_localizacao,
    image: row.responsavel_imagem || null,
    about: row.responsavel_biografia || '',
    whatsappNumber: normalizeBrazilPhone(row.responsavel_telefone),
  };
}

export function mapPetRow(row) {
  const gallery = Array.isArray(row.galeria) ? row.galeria.filter(Boolean) : [];

  return {
    id: row.id_pet,
    ownerId: row.id_usuario,
    name: row.nome,
    type: row.nome_especie,
    status: PET_STATUSES[row.status_pet] ?? row.status_pet,
    image: row.imagem || gallery[0] || null,
    illustrativeImage: row.nome.startsWith('DEMO 2026 -') && Boolean(row.imagem || gallery[0]),
    gallery,
    age: formatApproximateAge(row.data_nascimento_aproximada),
    ageInMonths: ageInMonths(row.data_nascimento_aproximada),
    breed: row.nome_raca || 'Sem raça definida',
    size: PET_SIZES[row.porte] ?? row.porte,
    sex: row.sexo === 'FEMEA' ? 'Fêmea' : 'Macho',
    description: row.descricao || '',
    health: Array.isArray(row.saude) ? row.saude.filter(Boolean) : [],
    location: row.localizacao || null,
    sponsorshipEnabled: Boolean(row.aceita_apadrinhamento),
    pixKey: row.chave_pix || '',
    needs: [],
    sponsorsCount: 0,
    owner: mapOwner(row),
  };
}

function mapNeedRow(row) {
  return {
    id: row.id_necessidade,
    type: row.tipo,
    description: row.descricao,
    estimatedValue: row.valor_estimado,
    fulfilled: row.atendido,
  };
}

async function getNeedsByPetIds(petIds) {
  if (petIds.length === 0) return [];

  const { data, error } = await supabase
    .from('necessidades_pet')
    .select('id_necessidade, id_pet, tipo, descricao, valor_estimado, atendido')
    .in('id_pet', petIds)
    .eq('atendido', false)
    .order('data_cadastro', { ascending: true });

  if (error) throw error;
  return data.map((row) => ({ petId: row.id_pet, ...mapNeedRow(row) }));
}

export async function listPets() {
  const { data, error } = await supabase
    .from('pets_publicos')
    .select('*')
    .order('data_cadastro', { ascending: false });

  if (error) throw error;
  return data.map(mapPetRow);
}

export async function listPetsByOwner(ownerId) {
  const numericOwnerId = Number(ownerId);
  if (!Number.isSafeInteger(numericOwnerId) || numericOwnerId <= 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('pets_publicos')
    .select('*')
    .eq('id_usuario', numericOwnerId)
    .order('data_cadastro', { ascending: false });

  if (error) throw error;
  const pets = data.map(mapPetRow);
  const needs = await getNeedsByPetIds(pets.map((pet) => pet.id));
  return pets.map((pet) => ({
    ...pet,
    needs: needs.filter((need) => need.petId === pet.id),
  }));
}

export async function countPetsByOwner(ownerId) {
  const numericOwnerId = Number(ownerId);
  if (!Number.isSafeInteger(numericOwnerId) || numericOwnerId <= 0) return 0;

  const { count, error } = await supabase
    .from('pets')
    .select('id_pet', { count: 'exact', head: true })
    .eq('id_usuario', numericOwnerId);

  if (error) throw error;
  return count ?? 0;
}

export async function getPetDetails(id) {
  const petId = Number(id);
  if (!Number.isSafeInteger(petId) || petId <= 0) return null;

  const { data, error } = await supabase
    .from('pets_publicos')
    .select('*')
    .eq('id_pet', petId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const pet = mapPetRow(data);
  if (!pet.sponsorshipEnabled) return pet;

  const [{ data: needs, error: needsError }, { data: sponsorsCount, error: countError }] =
    await Promise.all([
      supabase
        .from('necessidades_pet')
        .select('id_necessidade, id_pet, tipo, descricao, valor_estimado, atendido')
        .eq('id_pet', petId)
        .eq('atendido', false)
        .order('data_cadastro', { ascending: true }),
      supabase.rpc('contar_apadrinhamentos_pet', { p_id_pet: petId }),
    ]);

  if (needsError) throw needsError;
  if (countError) throw countError;

  return {
    ...pet,
    needs: needs.map(mapNeedRow),
    sponsorsCount: Number(sponsorsCount ?? 0),
  };
}

// ------------------------------------------------------------
// Cadastro de animal (formulário /cadastrar-animal)
// ------------------------------------------------------------

async function resolveSpeciesId(species) {
  const { data, error } = await supabase
    .from('especies')
    .select('id_especie')
    .eq('nome_especie', species)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    const catalogError = new Error(`A espécie "${species}" não está cadastrada no banco.`);
    catalogError.code = 'species_not_configured';
    throw catalogError;
  }

  return data.id_especie;
}

function photoExtension(file) {
  const fromName = /\.([a-zA-Z0-9]+)$/.exec(file.name ?? '')?.[1];
  if (fromName) return fromName.toLowerCase().slice(0, 5);

  const fromType = /^image\/([a-zA-Z0-9+.-]+)$/.exec(file.type ?? '')?.[1];
  if (fromType) return fromType === 'jpeg' ? 'jpg' : fromType.replace(/[^a-zA-Z0-9]/g, '');

  return 'jpg';
}

function uniquePhotoName(file) {
  const random =
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${random}.${photoExtension(file)}`;
}

async function uploadPetPhotos(photos, authUserId) {
  const uploaded = [];

  try {
    for (const photo of photos) {
      const path = `${authUserId}/${uniquePhotoName(photo.file)}`;
      const { error } = await supabase.storage.from(PET_PHOTO_BUCKET).upload(path, photo.file, {
        cacheControl: '31536000',
        contentType: photo.file.type || undefined,
        upsert: false,
      });

      if (error) throw error;

      const { data } = supabase.storage.from(PET_PHOTO_BUCKET).getPublicUrl(path);
      uploaded.push({ path, url: data.publicUrl });
    }
  } catch (error) {
    await removeUploadedPhotos(uploaded.map((file) => file.path));
    throw error;
  }

  return uploaded;
}

async function removeUploadedPhotos(paths) {
  if (paths.length === 0) return;

  try {
    await supabase.storage.from(PET_PHOTO_BUCKET).remove(paths);
  } catch {
    // Limpeza best-effort: se falhar, o anúncio já foi cancelado de qualquer forma.
  }
}

function getPetPhotoStoragePath(url) {
  const marker = `/storage/v1/object/public/${PET_PHOTO_BUCKET}/`;
  const pathStart = url.indexOf(marker);
  if (pathStart === -1) return null;

  return url.slice(pathStart + marker.length).split('?')[0];
}

// Salva o animal e as fotos. Em caso de falha no meio do caminho, desfaz o que
// já foi criado para não deixar anúncio sem fotos ou arquivos órfãos.
export async function createPet({ ownerId, authUserId, values, photos }) {
  if (!ownerId || !authUserId) {
    const sessionError = new Error('Sessão ou perfil inválido para cadastrar o animal.');
    sessionError.code = 'invalid_session';
    throw sessionError;
  }

  const speciesId = await resolveSpeciesId(values.species);
  const uploaded = await uploadPetPhotos(photos, authUserId);

  try {
    const { data: pet, error: petError } = await supabase
      .from('pets')
      .insert({
        id_usuario: ownerId,
        id_especie: speciesId,
        nome: values.name.trim(),
        sexo: PET_SEX_TO_DB[values.sex],
        data_nascimento_aproximada: approximateBirthDate(values.ageValue, values.ageUnit),
        porte: PET_SIZE_TO_DB[values.size],
        descricao: values.description.trim(),
        status_pet: PET_STATUS_TO_DB[values.status],
        raca_texto: values.breed.trim() || null,
        saude: values.health,
        bairro: values.neighborhood.trim() || null,
        cidade: values.city.trim() || null,
        estado: values.state.trim().toUpperCase() || null,
        aceita_apadrinhamento: Boolean(values.sponsorshipEnabled),
        chave_pix: values.sponsorshipEnabled ? values.pixKey?.trim() || null : null,
      })
      .select('id_pet, nome')
      .single();

    if (petError) throw petError;

    const coverIndex = Math.max(
      0,
      photos.findIndex((photo) => photo.isCover),
    );

    const { error: photosError } = await supabase.from('fotos_pet').insert(
      uploaded.map((file, index) => ({
        id_pet: pet.id_pet,
        url_foto: file.url,
        foto_principal: index === coverIndex,
      })),
    );

    if (photosError) {
      // Remove o anúncio recém-criado; o catch abaixo apaga as imagens.
      await supabase.from('pets').delete().eq('id_pet', pet.id_pet);
      throw photosError;
    }

    const needs = values.sponsorshipEnabled
      ? (values.needs ?? [])
          .filter((need) => need.description.trim())
          .map((need) => ({
            id_pet: pet.id_pet,
            tipo: need.type || 'outro',
            descricao: need.description.trim(),
            valor_estimado: need.estimatedValue ? Number(need.estimatedValue) : null,
          }))
      : [];

    if (needs.length > 0) {
      const { error: needsError } = await supabase.from('necessidades_pet').insert(needs);
      if (needsError) {
        await supabase.from('pets').delete().eq('id_pet', pet.id_pet);
        throw needsError;
      }
    }

    return pet;
  } catch (error) {
    await removeUploadedPhotos(uploaded.map((file) => file.path));
    throw error;
  }
}

export async function updateManagedPet(
  ownerId,
  petId,
  { name, description, status, sponsorshipEnabled, pixKey, needs = [] },
) {
  const numericOwnerId = Number(ownerId);
  const numericPetId = Number(petId);
  const dbStatus = PET_STATUS_TO_DB[status];

  if (!Number.isSafeInteger(numericOwnerId) || !Number.isSafeInteger(numericPetId) || !dbStatus) {
    throw new Error('Dados inválidos para atualizar o animal.');
  }

  const { data, error } = await supabase
    .from('pets')
    .update({
      nome: name.trim(),
      descricao: description.trim(),
      status_pet: dbStatus,
      aceita_apadrinhamento: Boolean(sponsorshipEnabled),
      chave_pix: sponsorshipEnabled ? pixKey?.trim() || null : null,
    })
    .eq('id_usuario', numericOwnerId)
    .eq('id_pet', numericPetId)
    .select('id_pet')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('O animal não foi encontrado ou não pertence a esta conta.');

  const { error: removeNeedsError } = await supabase
    .from('necessidades_pet')
    .delete()
    .eq('id_pet', numericPetId)
    .eq('atendido', false);
  if (removeNeedsError) throw removeNeedsError;

  const nextNeeds = sponsorshipEnabled
    ? (needs ?? [])
        .filter((need) => need.description.trim())
        .map((need) => ({
          id_pet: numericPetId,
          tipo: need.type || 'outro',
          descricao: need.description.trim(),
          valor_estimado: need.estimatedValue ? Number(need.estimatedValue) : null,
          atendido: Boolean(need.fulfilled),
        }))
    : [];

  if (nextNeeds.length > 0) {
    const { error: addNeedsError } = await supabase.from('necessidades_pet').insert(nextNeeds);
    if (addNeedsError) throw addNeedsError;
  }
}

export async function updateManagedPetStatus(ownerId, petId, status) {
  const numericOwnerId = Number(ownerId);
  const numericPetId = Number(petId);
  const dbStatus = PET_STATUS_TO_DB[status];

  if (!Number.isSafeInteger(numericOwnerId) || !Number.isSafeInteger(numericPetId) || !dbStatus) {
    throw new Error('Dados inválidos para atualizar o status do animal.');
  }

  const { data, error } = await supabase
    .from('pets')
    .update({ status_pet: dbStatus })
    .eq('id_usuario', numericOwnerId)
    .eq('id_pet', numericPetId)
    .select('id_pet')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('O animal não foi encontrado ou não pertence a esta conta.');
}

export async function deleteManagedPet(ownerId, petId) {
  const numericOwnerId = Number(ownerId);
  const numericPetId = Number(petId);

  if (!Number.isSafeInteger(numericOwnerId) || !Number.isSafeInteger(numericPetId)) {
    throw new Error('Dados inválidos para remover o animal.');
  }

  const { data: photos, error: photosError } = await supabase
    .from('fotos_pet')
    .select('url_foto')
    .eq('id_pet', numericPetId);

  if (photosError) throw photosError;

  const { data: deletedPet, error: deleteError } = await supabase
    .from('pets')
    .delete()
    .eq('id_usuario', numericOwnerId)
    .eq('id_pet', numericPetId)
    .select('id_pet')
    .maybeSingle();

  if (deleteError) throw deleteError;
  if (!deletedPet) throw new Error('O animal não foi encontrado ou não pertence a esta conta.');

  const storagePaths = photos
    .map((photo) => getPetPhotoStoragePath(photo.url_foto))
    .filter(Boolean);
  if (storagePaths.length === 0) return { storageCleanupFailed: false };

  const { error: storageError } = await supabase.storage
    .from(PET_PHOTO_BUCKET)
    .remove(storagePaths);
  if (storageError) {
    console.error(
      'Animal removido, mas não foi possível limpar todas as fotos do Storage.',
      storageError,
    );
  }

  return { storageCleanupFailed: Boolean(storageError) };
}

export async function createSponsorship({ petId, userId = null, type, details }) {
  const numericPetId = Number(petId);
  const numericUserId = userId === null ? null : Number(userId);
  const allowedTypes = new Set(['pix', 'remedio_insumo', 'mensal']);

  if (
    !Number.isSafeInteger(numericPetId) ||
    numericPetId <= 0 ||
    (numericUserId !== null && (!Number.isSafeInteger(numericUserId) || numericUserId <= 0)) ||
    !allowedTypes.has(type)
  ) {
    throw new Error('Dados inválidos para registrar o apadrinhamento.');
  }

  const { error } = await supabase.from('apadrinhamentos').insert({
    id_pet: numericPetId,
    id_usuario: numericUserId,
    tipo_apoio: type,
    detalhe_apoio: details,
  });

  if (error) throw error;
  return true;
}

function mapSponsorshipRows(rows, petNames) {
  return rows.map((row) => ({
    id: row.id_apadrinhamento,
    idPet: row.id_pet,
    petName: petNames.get(row.id_pet) ?? 'Animal',
    type: row.tipo_apoio,
    details: row.detalhe_apoio ?? {},
    status: row.status,
    createdAt: row.criado_em,
  }));
}

export async function listSponsorshipsByUser(userId) {
  const numericUserId = Number(userId);
  if (!Number.isSafeInteger(numericUserId) || numericUserId <= 0) return [];

  const { data: rows, error } = await supabase
    .from('apadrinhamentos')
    .select('id_apadrinhamento, id_pet, tipo_apoio, detalhe_apoio, status, criado_em')
    .eq('id_usuario', numericUserId)
    .order('criado_em', { ascending: false });

  if (error) throw error;
  if (rows.length === 0) return [];

  const petIds = [...new Set(rows.map((row) => row.id_pet))];
  const { data: pets, error: petsError } = await supabase
    .from('pets_publicos')
    .select('id_pet, nome')
    .in('id_pet', petIds);

  if (petsError) throw petsError;
  return mapSponsorshipRows(rows, new Map(pets.map((pet) => [pet.id_pet, pet.nome])));
}

export async function listSponsorshipsByOwner(ownerId) {
  const numericOwnerId = Number(ownerId);
  if (!Number.isSafeInteger(numericOwnerId) || numericOwnerId <= 0) return [];

  const { data: pets, error: petsError } = await supabase
    .from('pets')
    .select('id_pet, nome')
    .eq('id_usuario', numericOwnerId);

  if (petsError) throw petsError;
  if (pets.length === 0) return [];

  const { data: rows, error } = await supabase
    .from('apadrinhamentos')
    .select('id_apadrinhamento, id_pet, tipo_apoio, detalhe_apoio, status, criado_em')
    .in(
      'id_pet',
      pets.map((pet) => pet.id_pet),
    )
    .order('criado_em', { ascending: false });

  if (error) throw error;
  return mapSponsorshipRows(rows, new Map(pets.map((pet) => [pet.id_pet, pet.nome])));
}
