import { Check } from 'lucide-react';
import {
  MAX_DESCRIPTION_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  PET_HEALTH_OPTIONS,
} from '../../constants/petForm';
import { PetFormField } from './PetFormField';
import { PetFormSection } from './PetFormSection';
import { SponsorshipOptionsFields } from './SponsorshipOptionsFields';
import './PetAdditionalInfoForm.css';

// Segundo bloco: história, cuidados e localização.
export function PetAdditionalInfoForm({ values, errors, onChange, onToggleHealth }) {
  const descriptionLength = values.description.length;
  const remaining = MAX_DESCRIPTION_LENGTH - descriptionLength;

  return (
    <PetFormSection
      step="2"
      eyebrow="História e cuidados"
      title="Mais detalhes"
      description="Essas informações ajudam a encontrar a família certa."
    >
      <div className="pet-additional-grid">
        <div className="pet-description-wrap">
          <PetFormField
            id="pet-description"
            label="História do animal"
            error={errors.description}
            hint={`Conte como ele foi resgatado, o temperamento e o que ele gosta. Mínimo de ${MIN_DESCRIPTION_LENGTH} caracteres.`}
            required
          >
            <textarea
              value={values.description}
              maxLength={MAX_DESCRIPTION_LENGTH}
              placeholder="Ex.: O Thor foi resgatado no bairro... É dócil, brincalhão e se dá bem com crianças."
              onChange={(event) => onChange('description', event.target.value)}
            />
          </PetFormField>

          <span
            className={`pet-description-count${remaining < 80 ? ' is-near-limit' : ''}`}
            aria-hidden="true"
          >
            {descriptionLength}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>

        <fieldset
          className={`pet-health-fieldset${errors.health ? ' has-error' : ''}`}
          aria-describedby={errors.health ? 'pet-health-error' : 'pet-health-hint'}
        >
          <legend>Cuidados e saúde</legend>
          <p className="pet-form-hint" id="pet-health-hint">
            Marque o que já foi feito. Você pode atualizar depois.
          </p>

          <div className="pet-health-options">
            {PET_HEALTH_OPTIONS.map((option, index) => {
              const checked = values.health.includes(option);

              return (
                <label className={checked ? 'is-selected' : ''} key={option}>
                  <input
                    id={`pet-health-${index}`}
                    type="checkbox"
                    name="pet-health"
                    value={option}
                    checked={checked}
                    onChange={() => onToggleHealth(option)}
                  />
                  <span className="pet-health-check" aria-hidden="true">
                    {checked && <Check size={14} strokeWidth={2} aria-hidden="true" />}
                  </span>
                  {option}
                </label>
              );
            })}
          </div>

          {errors.health && (
            <p className="pet-form-error" id="pet-health-error" role="alert">
              {errors.health}
            </p>
          )}
        </fieldset>

        <fieldset className="pet-location-fieldset">
          <legend>Localização</legend>
          <p className="pet-form-hint">
            Onde o animal está agora. Ajuda quem procura um bichinho perto de casa.
          </p>

          <div className="pet-location-grid">
            <PetFormField id="pet-neighborhood" label="Bairro" error={errors.neighborhood}>
              <input
                type="text"
                value={values.neighborhood}
                maxLength={80}
                placeholder="Ex.: Centro"
                autoComplete="address-level3"
                onChange={(event) => onChange('neighborhood', event.target.value)}
              />
            </PetFormField>

            <PetFormField id="pet-city" label="Cidade" error={errors.city}>
              <input
                type="text"
                value={values.city}
                maxLength={80}
                placeholder="Ex.: São Paulo"
                autoComplete="address-level2"
                onChange={(event) => onChange('city', event.target.value)}
              />
            </PetFormField>

            <PetFormField id="pet-state" label="UF" error={errors.state}>
              <input
                type="text"
                value={values.state}
                maxLength={2}
                placeholder="SP"
                autoComplete="address-level1"
                onChange={(event) => onChange('state', event.target.value.toUpperCase())}
              />
            </PetFormField>
          </div>
        </fieldset>

        <SponsorshipOptionsFields values={values} onChange={onChange} />
      </div>
    </PetFormSection>
  );
}
