import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CircleCheck, X } from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { createSponsorship } from '../services/petsService';
import { buildWhatsAppUrl } from '../../../shared/utils/phone';
import './SponsorshipModal.css';

const SUPPORT_TYPES = [
  { value: 'pix', label: 'Contribuir via Pix' },
  { value: 'remedio_insumo', label: 'Doar um item' },
  { value: 'mensal', label: 'Apoiar todo mês' },
];
const SUGGESTED_AMOUNTS = [25, 50, 100];

export function SponsorshipModal({ pet, onClose, onSponsorshipCreated }) {
  const { currentUser } = useAuth();
  const [type, setType] = useState('pix');
  const [amount, setAmount] = useState('50');
  const [customAmount, setCustomAmount] = useState('');
  const [selectedNeedId, setSelectedNeedId] = useState('');
  const [message, setMessage] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const selectedNeed = useMemo(
    () => pet.needs.find((need) => String(need.id) === selectedNeedId),
    [pet.needs, selectedNeedId],
  );
  const chosenAmount = amount === 'other' ? customAmount : amount;

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  async function copyPixKey() {
    try {
      await navigator.clipboard.writeText(pet.pixKey);
      setCopyFeedback('Chave Pix copiada!');
    } catch (copyError) {
      console.error('Não foi possível copiar a chave Pix.', copyError);
      setCopyFeedback('Não foi possível copiar. Selecione e copie a chave manualmente.');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const parsedAmount = Number(String(chosenAmount).replace(',', '.'));
    if (type !== 'remedio_insumo' && (!Number.isFinite(parsedAmount) || parsedAmount <= 0)) {
      setError('Informe um valor válido maior que zero.');
      return;
    }
    if (type === 'remedio_insumo' && !selectedNeed) {
      setError('Selecione uma necessidade para continuar.');
      return;
    }

    const details =
      type === 'remedio_insumo'
        ? {
            necessidade_id: selectedNeed.id,
            item: selectedNeed.description,
            mensagem: message.trim(),
          }
        : {
            valor: parsedAmount,
            moeda: 'BRL',
            recorrente: type === 'mensal',
            mensagem: message.trim(),
          };

    setSaving(true);
    try {
      await createSponsorship({
        petId: pet.id,
        userId: currentUser?.id ?? null,
        type,
        details,
      });
      setSaved(true);
      onSponsorshipCreated();
    } catch (saveError) {
      console.error('Não foi possível registrar o apadrinhamento.', saveError);
      setError('Não foi possível registrar seu apoio agora. Tente novamente em instantes.');
    } finally {
      setSaving(false);
    }
  }

  const whatsappMessage = `Olá! Acabei de registrar meu apoio para ${pet.name}: ${
    type === 'remedio_insumo'
      ? `quero ajudar com ${selectedNeed?.description ?? 'um item necessário'}`
      : `${type === 'mensal' ? 'apadrinhamento mensal' : 'contribuição via Pix'} de R$ ${Number(
          chosenAmount || 0,
        )
          .toFixed(2)
          .replace('.', ',')}`
  }. Podemos combinar os próximos passos?`;
  const whatsappUrl = buildWhatsAppUrl(pet.owner.whatsappNumber, whatsappMessage);

  return (
    <div
      className="sponsorship-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="sponsorship-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sponsorship-modal-title"
      >
        <button
          className="sponsorship-modal-close"
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Fechar apadrinhamento"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {!saved ? (
          <>
            <p className="section-eyebrow">Um gesto que faz diferença</p>
            <h2 id="sponsorship-modal-title">Apadrinhe {pet.name}</h2>
            <p className="sponsorship-modal-intro">
              Escolha como deseja apoiar. O registro avisa ao responsável que você quer ajudar; o
              pagamento ou entrega são combinados diretamente.
            </p>

            <div className="sponsorship-type-options" role="group" aria-label="Forma de apoio">
              {SUPPORT_TYPES.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={type === option.value ? 'is-selected' : ''}
                  aria-pressed={type === option.value}
                  onClick={() => {
                    setType(option.value);
                    setError('');
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              {type !== 'remedio_insumo' ? (
                <fieldset className="sponsorship-amount-options">
                  <legend>
                    {type === 'mensal' ? 'Valor mensal sugerido' : 'Escolha um valor'}
                  </legend>
                  <div className="sponsorship-amount-buttons">
                    {SUGGESTED_AMOUNTS.map((suggested) => (
                      <button
                        type="button"
                        key={suggested}
                        className={amount === String(suggested) ? 'is-selected' : ''}
                        aria-pressed={amount === String(suggested)}
                        onClick={() => setAmount(String(suggested))}
                      >
                        R$ {suggested}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={amount === 'other' ? 'is-selected' : ''}
                      aria-pressed={amount === 'other'}
                      onClick={() => setAmount('other')}
                    >
                      Outro valor
                    </button>
                  </div>
                  {amount === 'other' && (
                    <label className="sponsorship-field-label">
                      Valor em reais
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        value={customAmount}
                        onChange={(event) => setCustomAmount(event.target.value)}
                        placeholder="Ex.: 75,00"
                      />
                    </label>
                  )}
                  {pet.pixKey ? (
                    <div className="sponsorship-pix-key">
                      <span>
                        <strong>Chave Pix do responsável</strong>
                        <code>{pet.pixKey}</code>
                      </span>
                      <button type="button" onClick={copyPixKey}>
                        Copiar chave
                      </button>
                    </div>
                  ) : (
                    <p className="sponsorship-no-pix">
                      A chave Pix não foi cadastrada. Registre seu interesse e combine a forma de
                      contribuição com o responsável.
                    </p>
                  )}
                  {copyFeedback && (
                    <p className="sponsorship-copy-feedback" role="status">
                      {copyFeedback}
                    </p>
                  )}
                  {type === 'mensal' && (
                    <p className="sponsorship-recurring-note">
                      O apoio mensal é uma intenção registrada, não uma cobrança automática.
                    </p>
                  )}
                </fieldset>
              ) : pet.needs.length > 0 ? (
                <fieldset className="sponsorship-need-options">
                  <legend>Escolha uma necessidade</legend>
                  {pet.needs.map((need) => (
                    <label
                      key={need.id}
                      className={selectedNeedId === String(need.id) ? 'is-selected' : ''}
                    >
                      <input
                        type="radio"
                        name="sponsorship-need"
                        value={need.id}
                        checked={selectedNeedId === String(need.id)}
                        onChange={(event) => setSelectedNeedId(event.target.value)}
                      />
                      <span>
                        <strong>{need.description}</strong>
                        {need.estimatedValue !== null && need.estimatedValue !== ''
                          ? ` · Aproximadamente R$ ${Number(need.estimatedValue).toFixed(2).replace('.', ',')}`
                          : ''}
                      </span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <p className="sponsorship-no-pix">
                  O responsável ainda não cadastrou itens específicos. Você pode registrar outro
                  tipo de apoio e combinar pelo WhatsApp.
                </p>
              )}

              <label className="sponsorship-field-label">
                Mensagem de carinho <span>(opcional)</span>
                <textarea
                  maxLength={500}
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={`Deixe uma mensagem para ${pet.name}...`}
                />
              </label>

              {error && (
                <p className="sponsorship-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="sponsorship-submit"
                type="submit"
                disabled={saving || (type === 'remedio_insumo' && pet.needs.length === 0)}
              >
                {saving ? 'Registrando...' : 'Confirmar apadrinhamento'}
              </button>
            </form>
          </>
        ) : (
          <div className="sponsorship-success">
            <span className="sponsorship-success-icon" aria-hidden="true">
              <CircleCheck size={24} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="section-eyebrow">Apoio registrado</p>
            <h2 id="sponsorship-modal-title">Obrigado por apoiar {pet.name}!</h2>
            <p>Seu interesse foi registrado. Combine o pagamento ou a entrega com o responsável.</p>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              Combinar pelo WhatsApp <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
            <button type="button" className="sponsorship-success-close" onClick={onClose}>
              Concluir
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
