import { useEffect, useRef, useState } from 'react';
import { Camera, Pencil } from 'lucide-react';
import { saveOwnProfile, uploadProfileAvatar } from '../../services/profilesService';

const EMPTY_ADDRESS = {
  cep: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  complement: '',
};
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function localPhoneDigits(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  return digits;
}

function formatPhone(value) {
  const digits = localPhoneDigits(value).slice(0, 11);
  if (digits.length < 3) return digits ? `(${digits}` : '';

  const areaCode = digits.slice(0, 2);
  const number = digits.slice(2);
  if (number.length <= 4) return `(${areaCode}) ${number}`;
  if (number.length <= 8) return `(${areaCode}) ${number.slice(0, 4)}-${number.slice(4)}`;
  return `(${areaCode}) ${number.slice(0, 5)}-${number.slice(5)}`;
}

function formatCep(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

function formatDocument(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2');
  }

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function initials(name) {
  return (
    String(name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

function initialFields(profile) {
  const address = profile.address ?? EMPTY_ADDRESS;
  return {
    name: profile.name ?? '',
    phone: formatPhone(profile.phone || profile.whatsappNumber),
    about: profile.about ?? '',
    address: {
      ...EMPTY_ADDRESS,
      ...address,
      cep: formatCep(address.cep),
    },
  };
}

export function ProfilePersonalForm({ profile, authUserId, onProfileUpdated }) {
  const [fields, setFields] = useState(() => initialFields(profile));
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [cepLookup, setCepLookup] = useState({ cep: '', kind: '', message: '' });
  const avatarInput = useRef(null);
  const isOrganization = profile.type === 'organization';
  const cepDigits = fields.address.cep.replace(/\D/g, '');
  const originalCep = useRef(profile.address?.cep?.replace(/\D/g, '') ?? '');

  useEffect(() => {
    if (!avatarPreview) return undefined;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  useEffect(() => {
    if (cepDigits.length !== 8 || cepDigits === originalCep.current) return undefined;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setCepLookup({ cep: cepDigits, kind: 'loading', message: 'Buscando endereço pelo CEP...' });

      try {
        const response = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('O serviço de CEP está indisponível.');

        const result = await response.json();
        if (result.erro) {
          setCepLookup({
            cep: cepDigits,
            kind: 'error',
            message: 'CEP não encontrado. Confira os números ou preencha o endereço manualmente.',
          });
          return;
        }

        setFields((current) => ({
          ...current,
          address: {
            ...current.address,
            street: current.address.street || result.logradouro || '',
            neighborhood: current.address.neighborhood || result.bairro || '',
            city: current.address.city || result.localidade || '',
            state: current.address.state || result.uf || '',
          },
        }));
        originalCep.current = cepDigits;
        setCepLookup({ cep: cepDigits, kind: 'success', message: 'Endereço encontrado.' });
      } catch (error) {
        if (error.name === 'AbortError') return;

        console.error('Não foi possível consultar o CEP.', error);
        setCepLookup({
          cep: cepDigits,
          kind: 'error',
          message: 'Não foi possível consultar o CEP. Você pode preencher o endereço manualmente.',
        });
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [cepDigits]);

  function updateField(key, value) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function updateAddress(key, value) {
    setFields((current) => ({
      ...current,
      address: { ...current.address, [key]: value },
    }));
  }

  function handleAvatarSelection(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type) || file.size > MAX_AVATAR_SIZE) {
      setErrorMessage('Escolha uma imagem JPG, PNG ou WebP de até 5 MB.');
      event.target.value = '';
      return;
    }

    setErrorMessage('');
    setNotice('');
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice('');
    setErrorMessage('');

    const name = fields.name.trim();
    const phone = localPhoneDigits(fields.phone);
    const addressValues = Object.values(fields.address).map((value) => String(value).trim());
    const hasAddress = addressValues.some(Boolean);

    if (name.length < 2) {
      setErrorMessage('Informe um nome com pelo menos 2 caracteres.');
      return;
    }

    if (phone.length !== 10 && phone.length !== 11) {
      setErrorMessage('Informe um telefone com DDD e 10 ou 11 dígitos.');
      return;
    }

    if (hasAddress) {
      const requiredAddressIsMissing =
        cepDigits.length !== 8 ||
        !fields.address.street.trim() ||
        !fields.address.neighborhood.trim() ||
        !fields.address.city.trim() ||
        fields.address.state.trim().length !== 2;
      if (requiredAddressIsMissing) {
        setErrorMessage('Complete o CEP, logradouro, bairro, cidade e estado do endereço.');
        return;
      }
    }

    const nameParts = name.split(/\s+/);
    let profileSaved = false;
    let avatarSaved = !avatarFile;
    setSaving(true);

    try {
      await saveOwnProfile({
        profileId: profile.id,
        name: isOrganization ? name : nameParts[0],
        surname: isOrganization ? '' : nameParts.slice(1).join(' '),
        phone,
        about: fields.about,
        address: {
          ...fields.address,
          cep: cepDigits,
          state: fields.address.state.trim().toUpperCase(),
        },
      });
      profileSaved = true;

      let cleanupWarning = '';
      if (avatarFile) {
        const result = await uploadProfileAvatar({
          profileId: profile.id,
          authUserId,
          file: avatarFile,
        });
        cleanupWarning = result.cleanupWarning;
        avatarSaved = true;
      }

      await onProfileUpdated();
      setAvatarFile(null);
      setAvatarPreview('');
      setNotice(
        cleanupWarning ? `Perfil atualizado. ${cleanupWarning}` : 'Perfil atualizado com sucesso.',
      );
    } catch (error) {
      console.error('Não foi possível salvar o perfil.', error);
      if (profileSaved && !avatarSaved) {
        setErrorMessage(
          'Os dados foram salvos, mas não foi possível enviar a foto. Tente novamente.',
        );
      } else if (profileSaved) {
        setErrorMessage(
          'Os dados foram salvos, mas não foi possível atualizar a tela. Recarregue o perfil.',
        );
      } else {
        setErrorMessage(
          'Não foi possível salvar as alterações. Confira os dados e tente novamente.',
        );
      }

      if (profileSaved) {
        try {
          await onProfileUpdated();
        } catch (refreshError) {
          console.error('Não foi possível atualizar os dados do perfil na tela.', refreshError);
        }
      }
    } finally {
      setSaving(false);
    }
  }

  const visibleCepLookup = cepLookup.cep === cepDigits ? cepLookup : null;
  const avatarSource = avatarPreview || profile.image;

  return (
    <section className="profile-editor-card" aria-labelledby="profile-personal-title">
      <header className="profile-block-heading">
        <div>
          <p className="profile-block-eyebrow">Seu perfil</p>
          <h2 id="profile-personal-title">
            {isOrganization ? 'Informações da ONG' : 'Dados pessoais'}
          </h2>
        </div>
        <span className="profile-block-icon" aria-hidden="true">
          <Pencil size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </header>

      <form className="profile-personal-form" onSubmit={handleSubmit}>
        <div className="profile-personal-layout">
          <div className="profile-avatar-editor">
            <div className="profile-avatar-preview">
              {avatarSource ? (
                <img src={avatarSource} alt={`Foto de perfil de ${profile.name}`} />
              ) : (
                <span aria-hidden="true">{initials(fields.name)}</span>
              )}
            </div>
            <input
              ref={avatarInput}
              className="visually-hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarSelection}
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              className="profile-avatar-button"
              type="button"
              onClick={() => avatarInput.current?.click()}
            >
              <Camera size={16} strokeWidth={1.75} aria-hidden="true" /> Alterar foto
            </button>
            <p>JPG, PNG ou WebP · até 5 MB</p>
          </div>

          <div className="profile-form-fields">
            <div className="profile-form-grid">
              <label className="profile-form-field">
                <span>{isOrganization ? 'Nome de exibição da ONG' : 'Nome completo'}</span>
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={150}
                  value={fields.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  required
                />
              </label>

              <label className="profile-form-field">
                <span>{isOrganization ? 'CNPJ' : 'CPF'}</span>
                <input
                  type="text"
                  value={formatDocument(profile.document)}
                  readOnly
                  aria-describedby="profile-document-help"
                />
                <small id="profile-document-help">
                  Documento cadastrado; para sua segurança, não pode ser alterado por aqui.
                </small>
              </label>

              {isOrganization && profile.organizationLegalName && (
                <label className="profile-form-field">
                  <span>Razão social cadastrada</span>
                  <input type="text" value={profile.organizationLegalName} readOnly />
                </label>
              )}

              <label className="profile-form-field">
                <span>Telefone / WhatsApp</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="(00) 00000-0000"
                  value={fields.phone}
                  onChange={(event) => updateField('phone', formatPhone(event.target.value))}
                  required
                />
              </label>

              <label className="profile-form-field profile-form-field-wide">
                <span>Bio / descrição</span>
                <textarea
                  rows="4"
                  maxLength={1000}
                  placeholder={
                    isOrganization
                      ? 'Conte um pouco sobre a atuação da ONG e o cuidado com os animais.'
                      : 'Conte um pouco sobre seu lar e sua experiência com animais.'
                  }
                  value={fields.about}
                  onChange={(event) => updateField('about', event.target.value)}
                />
                <small>{fields.about.length}/1000 caracteres</small>
              </label>
            </div>

            <fieldset className="profile-address-fields">
              <legend>
                Endereço <span>(opcional)</span>
              </legend>
              <div className="profile-form-grid">
                <label className="profile-form-field">
                  <span>CEP</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="00000-000"
                    value={fields.address.cep}
                    onChange={(event) => updateAddress('cep', formatCep(event.target.value))}
                  />
                </label>
                <label className="profile-form-field profile-form-field-wide">
                  <span>Logradouro</span>
                  <input
                    type="text"
                    autoComplete="address-line1"
                    value={fields.address.street}
                    onChange={(event) => updateAddress('street', event.target.value)}
                  />
                </label>
                <label className="profile-form-field">
                  <span>Número</span>
                  <input
                    type="text"
                    autoComplete="address-line2"
                    maxLength={20}
                    value={fields.address.number}
                    onChange={(event) => updateAddress('number', event.target.value)}
                  />
                </label>
                <label className="profile-form-field">
                  <span>Bairro</span>
                  <input
                    type="text"
                    autoComplete="address-level3"
                    value={fields.address.neighborhood}
                    onChange={(event) => updateAddress('neighborhood', event.target.value)}
                  />
                </label>
                <label className="profile-form-field">
                  <span>Cidade</span>
                  <input
                    type="text"
                    autoComplete="address-level2"
                    value={fields.address.city}
                    onChange={(event) => updateAddress('city', event.target.value)}
                  />
                </label>
                <label className="profile-form-field">
                  <span>Estado (UF)</span>
                  <input
                    type="text"
                    autoComplete="address-level1"
                    maxLength={2}
                    value={fields.address.state}
                    onChange={(event) => updateAddress('state', event.target.value.toUpperCase())}
                  />
                </label>
                <label className="profile-form-field">
                  <span>Complemento</span>
                  <input
                    type="text"
                    maxLength={100}
                    value={fields.address.complement}
                    onChange={(event) => updateAddress('complement', event.target.value)}
                  />
                </label>
              </div>
              {visibleCepLookup?.message && (
                <p
                  className={`profile-cep-feedback is-${visibleCepLookup.kind}`}
                  role={visibleCepLookup.kind === 'error' ? 'alert' : 'status'}
                >
                  {visibleCepLookup.message}
                </p>
              )}
            </fieldset>
          </div>
        </div>

        {errorMessage && (
          <p className="profile-form-feedback is-error" role="alert">
            {errorMessage}
          </p>
        )}
        {notice && (
          <p className="profile-form-feedback is-success" role="status">
            {notice}
          </p>
        )}

        <div className="profile-form-actions">
          <button className="profile-button-primary" type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </section>
  );
}
