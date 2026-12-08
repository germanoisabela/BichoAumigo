import { useState } from 'react';
import './SponsorshipOptionsFields.css';

export function SponsorshipOptionsFields({ values, onChange, idPrefix = 'pet' }) {
  const [newNeed, setNewNeed] = useState({
    description: '',
    estimatedValue: '',
    type: 'outro',
  });

  function addNeed(event) {
    event.preventDefault();
    const description = newNeed.description.trim();
    if (!description) return;

    onChange('needs', [
      ...values.needs,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        description,
        estimatedValue: newNeed.estimatedValue,
        type: newNeed.type,
      },
    ]);
    setNewNeed({ description: '', estimatedValue: '', type: 'outro' });
  }

  function removeNeed(needId) {
    onChange(
      'needs',
      values.needs.filter((need, index) => (need.id ?? index) !== needId),
    );
  }

  return (
    <fieldset className="sponsorship-options">
      <legend>Opções de apadrinhamento</legend>
      <p className="pet-form-hint">
        Configure como as pessoas podem apoiar este animal. Os pagamentos são combinados diretamente
        com você.
      </p>

      <label className="sponsorship-options-toggle">
        <input
          type="checkbox"
          checked={values.sponsorshipEnabled}
          onChange={(event) => onChange('sponsorshipEnabled', event.target.checked)}
        />
        Permitir apadrinhamento para este animal
      </label>

      {values.sponsorshipEnabled && (
        <div className="sponsorship-options-fields">
          <label htmlFor={`${idPrefix}-pix-key`}>Chave Pix</label>
          <input
            id={`${idPrefix}-pix-key`}
            type="text"
            maxLength={150}
            autoComplete="off"
            placeholder="Chave Pix do responsável ou da ONG"
            value={values.pixKey}
            onChange={(event) => onChange('pixKey', event.target.value)}
          />

          <div className="sponsorship-needs-editor">
            <strong>O que este animal precisa?</strong>
            {values.needs.length > 0 && (
              <ul>
                {values.needs.map((need, index) => (
                  <li key={need.id ?? `${need.description}-${index}`}>
                    <span>
                      {need.description}
                      {need.estimatedValue ? ` · R$ ${need.estimatedValue}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeNeed(need.id ?? index)}
                      aria-label={`Remover ${need.description}`}
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="sponsorship-need-entry">
              <input
                type="text"
                maxLength={120}
                placeholder="Ex.: Ração especial"
                aria-label="Nome da necessidade"
                value={newNeed.description}
                onChange={(event) =>
                  setNewNeed((current) => ({ ...current, description: event.target.value }))
                }
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Valor aproximado (opcional)"
                aria-label="Valor aproximado"
                value={newNeed.estimatedValue}
                onChange={(event) =>
                  setNewNeed((current) => ({ ...current, estimatedValue: event.target.value }))
                }
              />
              <select
                aria-label="Tipo da necessidade"
                value={newNeed.type}
                onChange={(event) =>
                  setNewNeed((current) => ({ ...current, type: event.target.value }))
                }
              >
                <option value="remedio">Remédio</option>
                <option value="racao">Ração</option>
                <option value="exame">Exame</option>
                <option value="insumo">Insumo</option>
                <option value="outro">Outro</option>
              </select>
              <button type="button" onClick={addNeed} disabled={!newNeed.description.trim()}>
                Adicionar item
              </button>
            </div>
          </div>
        </div>
      )}
    </fieldset>
  );
}
