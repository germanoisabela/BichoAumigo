import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, CircleCheck, Lightbulb } from 'lucide-react';
import { AccountSidebar } from '../components/account/AccountSidebar';
import { PetAdditionalInfoForm } from '../components/pets/PetAdditionalInfoForm';
import { PetBasicInfoForm } from '../components/pets/PetBasicInfoForm';
import { PetPhotoUploader } from '../components/pets/PetPhotoUploader';
import { MAX_PET_PHOTOS, MAX_PET_PHOTO_SIZE } from '../constants/petForm';
import { useAuth } from '../hooks/useAuth';
import { createPet } from '../services/petsService';
import { EMPTY_PET_FORM, calculatePetFormCompletion, validatePetForm } from '../utils/petForm';
import './CreatePet.css';

const FIELD_IDS = {
  photos: 'pet-photo-input',
  name: 'pet-name',
  species: 'pet-species',
  breed: 'pet-breed',
  sex: 'pet-sex-macho',
  ageValue: 'pet-age',
  size: 'pet-size-pequeno',
  status: 'pet-status-disponivel',
  description: 'pet-description',
  health: 'pet-health-0',
  neighborhood: 'pet-neighborhood',
  city: 'pet-city',
  state: 'pet-state',
};
const FIELD_ORDER = Object.keys(FIELD_IDS);

function fileError(file) {
  if (!file.type.startsWith('image/')) {
    return `"${file.name}" não é uma imagem.`;
  }
  if (file.size > MAX_PET_PHOTO_SIZE) {
    return `"${file.name}" passa de 5 MB.`;
  }
  return null;
}

function newPhotoId(file) {
  const random =
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${file.name}-${file.lastModified}-${random}`;
}

// Traduz os erros mais comuns do Supabase/Storage em uma mensagem acionável.
function describeCreateError(error) {
  const message = String(error?.message ?? '');

  if (error?.code === 'species_not_configured' || /espécie .* não está cadastrada/i.test(message)) {
    return 'O catálogo de espécies ainda não está configurado. Execute o arquivo supabase/setup.sql no Supabase para liberar o cadastro.';
  }

  if (/bucket.*not found|bucket not found/i.test(message)) {
    return 'O espaço de fotos (bucket "pets") ainda não existe. Execute o supabase/setup.sql no Supabase e tente novamente.';
  }

  if (error?.code === 'invalid_session') {
    return 'Não encontramos seu cadastro de responsável. Saia e entre novamente; se o problema continuar, fale com o suporte.';
  }

  if (error?.code === '42501' || /row-level security|permission denied/i.test(message)) {
    return 'Sua conta não tem permissão para cadastrar este animal. Confirme se o perfil foi criado corretamente no Supabase e tente novamente.';
  }

  if (error?.code === '23503') {
    return 'Faltam dados de referência (espécie ou responsável) no banco. Execute o supabase/setup.sql e tente novamente.';
  }

  if (/failed to fetch|networkerror|network request failed/i.test(message)) {
    return 'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.';
  }

  return 'Não foi possível cadastrar o animal agora. Tente novamente em instantes.';
}

export function CreatePet() {
  const { currentUser, session } = useAuth();
  const [values, setValues] = useState(EMPTY_PET_FORM);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [createdPet, setCreatedPet] = useState(null);

  const formRef = useRef(null);
  const objectUrlsRef = useRef(new Set());

  const revokeAllObjectUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) URL.revokeObjectURL(url);
    objectUrlsRef.current.clear();
  }, []);

  useEffect(() => revokeAllObjectUrls, [revokeAllObjectUrls]);

  const completion = useMemo(() => calculatePetFormCompletion(values, photos), [values, photos]);

  function clearFieldError(field) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError('');
  }

  function handleChange(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  }

  function handleToggleHealth(option) {
    setValues((current) => ({
      ...current,
      health: current.health.includes(option)
        ? current.health.filter((item) => item !== option)
        : [...current.health, option],
    }));
    clearFieldError('health');
  }

  function handleAddFiles(fileList) {
    const remaining = MAX_PET_PHOTOS - photos.length;

    if (remaining <= 0) {
      setErrors((current) => ({
        ...current,
        photos: `Você já adicionou o máximo de ${MAX_PET_PHOTOS} fotos.`,
      }));
      return;
    }

    const accepted = [];
    let message = '';

    for (const file of fileList) {
      if (accepted.length >= remaining) {
        message = `Você pode adicionar no máximo ${MAX_PET_PHOTOS} fotos.`;
        break;
      }

      const validationMessage = fileError(file);
      if (validationMessage) {
        message = validationMessage;
        continue;
      }

      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);
      accepted.push({ id: newPhotoId(file), file, url, isCover: false });
    }

    if (accepted.length > 0) {
      setPhotos((current) => {
        const next = [...current, ...accepted];
        if (!next.some((photo) => photo.isCover)) {
          next[0] = { ...next[0], isCover: true };
        }
        return next;
      });
    }

    setErrors((current) => {
      const next = { ...current };
      if (accepted.length > 0) delete next.photos;
      if (message) next.photos = message;
      return next;
    });
  }

  function handleRemovePhoto(id) {
    setPhotos((current) => {
      const target = current.find((photo) => photo.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        objectUrlsRef.current.delete(target.url);
      }

      const next = current.filter((photo) => photo.id !== id);
      if (target?.isCover && next.length > 0) {
        next[0] = { ...next[0], isCover: true };
      }
      return next;
    });
    clearFieldError('photos');
  }

  function handleSetCover(id) {
    setPhotos((current) => current.map((photo) => ({ ...photo, isCover: photo.id === id })));
  }

  function focusFirstError(nextErrors) {
    const field = FIELD_ORDER.find((key) => nextErrors[key]);
    const element = field ? document.getElementById(FIELD_IDS[field]) : null;

    if (!element) return;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const nextErrors = validatePetForm(values, photos);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => focusFirstError(nextErrors));
      return;
    }

    if (!currentUser?.id) {
      setSubmitError(
        'Não encontramos seu cadastro de responsável. Saia e entre novamente; se o problema continuar, fale com o suporte.',
      );
      return;
    }

    if (!session?.user?.id) {
      setSubmitError('Sua sessão expirou. Entre novamente para continuar.');
      return;
    }

    setSaving(true);

    try {
      const pet = await createPet({
        ownerId: currentUser.id,
        authUserId: session.user.id,
        values,
        photos,
      });

      revokeAllObjectUrls();
      setPhotos([]);
      setCreatedPet(pet);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Não foi possível cadastrar o animal.', error);
      setSubmitError(describeCreateError(error));
      requestAnimationFrame(() => {
        document
          .querySelector('.create-pet-submit-error')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    revokeAllObjectUrls();
    setValues(EMPTY_PET_FORM);
    setPhotos([]);
    setErrors({});
    setSubmitError('');
    setCreatedPet(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (createdPet) {
    return (
      <main className="create-pet-page">
        <Link className="profile-back create-pet-back" to="/meus-animais">
          <span aria-hidden="true">
            <ArrowLeft size={16} strokeWidth={1.75} />
          </span>{' '}
          Meus animais
        </Link>

        <section className="create-pet-success" aria-labelledby="create-pet-success-title">
          <span className="create-pet-success-icon" aria-hidden="true">
            <CircleCheck size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <p className="section-eyebrow">Cadastro concluído</p>
          <h1 id="create-pet-success-title">{createdPet.nome} já está no catálogo!</h1>
          <p>
            O anúncio foi publicado com as fotos e os cuidados que você informou. Agora é só
            compartilhar e acompanhar as pessoas interessadas.
          </p>

          <div className="create-pet-success-actions">
            <Link className="create-pet-primary" to={`/animais/${createdPet.id_pet}`}>
              Ver anúncio <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button className="create-pet-secondary" type="button" onClick={handleReset}>
              Cadastrar outro animal
            </button>
            <Link className="create-pet-secondary" to="/meus-animais">
              Ver meus animais
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="create-pet-page">
      <Link className="profile-back create-pet-back" to="/meus-animais">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Meus animais
      </Link>

      <header className="create-pet-heading">
        <div className="create-pet-heading-copy">
          <p className="section-eyebrow">Adoção responsável</p>
          <h1>Cadastrar um animal</h1>
          <p>
            Conte a história do bichinho, mostre fotos e informe os cuidados. Anúncios completos
            encontram famílias mais rápido.
          </p>
        </div>

        <div
          className="create-pet-progress"
          role="progressbar"
          aria-label="Preenchimento do anúncio"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
        >
          <div className="create-pet-progress-top">
            <span>Perfil do anúncio</span>
            <strong>{completion}%</strong>
          </div>
          <div className="create-pet-progress-track" aria-hidden="true">
            <span style={{ width: `${completion}%` }} />
          </div>
          <small>Preencha os campos com * para publicar.</small>
        </div>
      </header>

      <div className="create-pet-layout">
        <aside className="create-pet-aside" aria-label="Conta e fotos">
          <AccountSidebar active="pets" />

          <PetPhotoUploader
            photos={photos}
            onAddFiles={handleAddFiles}
            onRemove={handleRemovePhoto}
            onSetCover={handleSetCover}
            error={errors.photos}
            disabled={saving}
          />

          <div className="create-pet-tip">
            <span aria-hidden="true">
              <Lightbulb size={16} strokeWidth={1.75} />
            </span>
            <p>
              <strong>Dica:</strong> fotos com boa luz e o animal de frente chamam mais atenção. A
              primeira foto vira a capa do card.
            </p>
          </div>
        </aside>

        <form
          className="create-pet-form"
          ref={formRef}
          noValidate
          aria-busy={saving}
          onSubmit={handleSubmit}
        >
          <PetBasicInfoForm
            values={values}
            errors={errors}
            photos={photos}
            onChange={handleChange}
          />

          <PetAdditionalInfoForm
            values={values}
            errors={errors}
            onChange={handleChange}
            onToggleHealth={handleToggleHealth}
          />

          {submitError && (
            <p className="create-pet-submit-error" role="alert">
              {submitError}
            </p>
          )}

          <footer className="create-pet-footer">
            <p>
              Ao cadastrar, você confirma que as informações são verdadeiras e que o animal está sob
              sua responsabilidade.
            </p>

            <div className="create-pet-footer-actions">
              <Link className="create-pet-cancel" to="/meus-animais">
                Cancelar
              </Link>
              <button className="create-pet-submit" type="submit" disabled={saving}>
                {saving ? 'Cadastrando...' : 'Cadastrar animal'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
}
