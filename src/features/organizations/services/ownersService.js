import { OWNER_TYPES } from '../../../shared/constants/accountTypes';
import { supabase } from '../../../shared/lib/supabase';
import { normalizeBrazilPhone } from '../../../shared/utils/phone';
import { listPetsByOwner } from '../../pets/services/petsService';

function mapOwnerRow(row) {
  const isOrganization = row.responsavel_tipo_conta === 'JURIDICA';

  return {
    id: row.id_usuario,
    type: isOrganization ? OWNER_TYPES.ORGANIZATION : OWNER_TYPES.USER,
    name: row.responsavel_nome,
    description: row.responsavel_descricao,
    location: row.responsavel_localizacao,
    image: row.responsavel_imagem || null,
    about: row.responsavel_biografia || '',
    whatsappNumber: normalizeBrazilPhone(row.responsavel_telefone),
  };
}

function toOwnerId(ownerId) {
  const numericOwnerId = Number(ownerId);
  return Number.isSafeInteger(numericOwnerId) && numericOwnerId > 0 ? numericOwnerId : null;
}

// Busca um responsável público mesmo que ele ainda não tenha pets anunciados.
export async function getOwnerById(ownerId) {
  const numericOwnerId = toOwnerId(ownerId);
  if (!numericOwnerId) return null;

  const { data, error } = await supabase
    .from('responsaveis_publicos')
    .select('*')
    .eq('id_usuario', numericOwnerId)
    .maybeSingle();

  if (error) throw error;
  return data ? mapOwnerRow(data) : null;
}

// Lista as ONGs/instituições ativas para a página /ongs.
export async function listOrganizations() {
  const { data, error } = await supabase
    .from('responsaveis_publicos')
    .select('*')
    .eq('responsavel_tipo_conta', 'JURIDICA')
    .order('responsavel_nome');

  if (error) throw error;
  return data.map(mapOwnerRow);
}

// Retorna `{ owner, pets }` com o responsável e os animais anunciados por ele,
// ou `null` se o responsável não existir (inclusive sem pets).
export async function getOwnerWithPets(ownerId) {
  const owner = await getOwnerById(ownerId);
  if (!owner) return null;

  const pets = await listPetsByOwner(owner.id);
  return { owner, pets };
}
