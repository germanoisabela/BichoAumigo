import { Mars, PawPrint, Venus } from 'lucide-react';
import { PetFormField } from './PetFormField';
import { PetFormSection } from './PetFormSection';
import { PET_SEXES, PET_SIZES, PET_SPECIES, PET_STATUS_OPTIONS } from '../../constants/petForm';
import { breedSuggestions } from '../../utils/petForm';
import './PetBasicInfoForm.css';

function slug(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Primeiro bloco: identidade e características do animal.
export function PetBasicInfoForm({ values, errors, photos, onChange }) {
  const suggestions = breedSuggestions(values.species);
  const coverPhoto = photos.find((photo) => photo.isCover) ?? photos[0];

  return (
    <PetFormSection
      step="1"
      eyebrow="Perfil do animal"
      title="Informações básicas"
      description="Comece pelo essencial. Você poderá editar tudo depois."
    >
      <div className="pet-basic-content">
        <figure
          className={`pet-cover-preview${coverPhoto ? ' has-photo' : ''}`}
          aria-label={coverPhoto ? 'Prévia da foto de capa' : 'Prévia da foto principal'}
        >
          {coverPhoto ? (
            <img src={coverPhoto.url} alt={`Foto de capa de ${values.name || 'seu animal'}`} />
          ) : (
            <PawPrint size={24} strokeWidth={1.75} aria-hidden="true" />
          )}
          <figcaption>{coverPhoto ? 'Foto de capa' : 'A capa aparece aqui'}</figcaption>
        </figure>

        <div className="pet-basic-grid">
          <PetFormField
            id="pet-name"
            label="Nome do animal"
            error={errors.name}
            required
            className="pet-field-span-2"
          >
            <input
              type="text"
              value={values.name}
              maxLength={100}
              placeholder="Ex.: Thor"
              autoComplete="off"
              onChange={(event) => onChange('name', event.target.value)}
            />
          </PetFormField>

          <PetFormField id="pet-species" label="Espécie" error={errors.species} required>
            <select
              value={values.species}
              onChange={(event) => onChange('species', event.target.value)}
            >
              <option value="">Selecione a espécie</option>
              {PET_SPECIES.map((species) => (
                <option key={species.value} value={species.value}>
                  {species.label}
                </option>
              ))}
            </select>
          </PetFormField>

          <PetFormField
            id="pet-breed"
            label="Raça"
            error={errors.breed}
            hint="Opcional. Se não souber, use SRD - Sem Raça Definida."
          >
            <input
              type="text"
              value={values.breed}
              maxLength={100}
              list="pet-breed-suggestions"
              placeholder="Ex.: SRD - Sem Raça Definida"
              autoComplete="off"
              onChange={(event) => onChange('breed', event.target.value)}
            />
          </PetFormField>

          <datalist id="pet-breed-suggestions">
            {suggestions.map((breed) => (
              <option key={breed} value={breed} />
            ))}
          </datalist>

          <fieldset
            className={`pet-choice-fieldset${errors.sex ? ' has-error' : ''}`}
            aria-describedby={errors.sex ? 'pet-sex-error' : undefined}
          >
            <legend>
              Sexo
              <span className="pet-form-required" aria-hidden="true">
                *
              </span>
            </legend>

            <div className="pet-segmented">
              {PET_SEXES.map((option) => {
                const id = `pet-sex-${slug(option.value)}`;
                const checked = values.sex === option.value;

                return (
                  <label className={checked ? 'is-selected' : ''} key={option.value}>
                    <input
                      id={id}
                      type="radio"
                      name="pet-sex"
                      value={option.value}
                      checked={checked}
                      onChange={() => onChange('sex', option.value)}
                    />
                    {option.value === 'Macho' ? (
                      <Mars size={16} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Venus size={16} strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {option.label}
                  </label>
                );
              })}
            </div>

            {errors.sex && (
              <p className="pet-form-error" id="pet-sex-error" role="alert">
                {errors.sex}
              </p>
            )}
          </fieldset>

          <div className="pet-age-row">
            <PetFormField
              id="pet-age"
              label="Idade aproximada"
              error={errors.ageValue}
              hint="Opcional · em anos ou meses"
            >
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="480"
                step="1"
                value={values.ageValue}
                placeholder="Ex.: 2"
                onChange={(event) => onChange('ageValue', event.target.value)}
              />
            </PetFormField>

            <PetFormField id="pet-age-unit" label="Unidade">
              <select
                value={values.ageUnit}
                onChange={(event) => onChange('ageUnit', event.target.value)}
              >
                <option value="anos">anos</option>
                <option value="meses">meses</option>
              </select>
            </PetFormField>
          </div>

          <fieldset
            className={`pet-choice-fieldset pet-field-span-2${errors.size ? ' has-error' : ''}`}
            aria-describedby={errors.size ? 'pet-size-error' : undefined}
          >
            <legend>
              Porte
              <span className="pet-form-required" aria-hidden="true">
                *
              </span>
            </legend>

            <div className="pet-size-options">
              {PET_SIZES.map((option) => {
                const id = `pet-size-${slug(option.value)}`;
                const checked = values.size === option.value;

                return (
                  <label className={checked ? 'is-selected' : ''} key={option.value}>
                    <input
                      id={id}
                      type="radio"
                      name="pet-size"
                      value={option.value}
                      checked={checked}
                      onChange={() => onChange('size', option.value)}
                    />
                    <strong>{option.label}</strong>
                    <small>{option.hint}</small>
                  </label>
                );
              })}
            </div>

            {errors.size && (
              <p className="pet-form-error" id="pet-size-error" role="alert">
                {errors.size}
              </p>
            )}
          </fieldset>

          <fieldset
            className={`pet-choice-fieldset pet-field-span-2${errors.status ? ' has-error' : ''}`}
            aria-describedby={errors.status ? 'pet-status-error' : undefined}
          >
            <legend>
              Situação do anúncio
              <span className="pet-form-required" aria-hidden="true">
                *
              </span>
            </legend>

            <div className="pet-status-options">
              {PET_STATUS_OPTIONS.map((option) => {
                const id = `pet-status-${slug(option.value)}`;
                const checked = values.status === option.value;

                return (
                  <label className={checked ? 'is-selected' : ''} key={option.value}>
                    <input
                      id={id}
                      type="radio"
                      name="pet-status"
                      value={option.value}
                      checked={checked}
                      onChange={() => onChange('status', option.value)}
                    />
                    <span className="pet-status-icon" aria-hidden="true">
                      <option.icon size={16} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="pet-status-copy">
                      <strong>{option.label}</strong>
                      <small>{option.description}</small>
                    </span>
                  </label>
                );
              })}
            </div>

            {errors.status && (
              <p className="pet-form-error" id="pet-status-error" role="alert">
                {errors.status}
              </p>
            )}
          </fieldset>
        </div>
      </div>
    </PetFormSection>
  );
}
