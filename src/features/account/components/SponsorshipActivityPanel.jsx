import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import { useAsyncData } from '../../../shared/hooks/useAsyncData';
import { listSponsorshipsByOwner, listSponsorshipsByUser } from '../../pets/services/petsService';
import './SponsorshipActivityPanel.css';

const SUPPORT_LABELS = {
  pix: 'Contribuição via Pix',
  remedio_insumo: 'Doação de item',
  mensal: 'Apoio mensal',
};

function describeDetails(sponsorship) {
  const { details, type } = sponsorship;

  if (type === 'remedio_insumo') return details.item || 'Item necessário';
  if (details.valor === undefined || details.valor === null) return 'Valor combinado diretamente';
  return `R$ ${Number(details.valor).toFixed(2).replace('.', ',')}${type === 'mensal' ? ' por mês' : ''}`;
}

export function SponsorshipActivityPanel({ mode, userId, ownerId }) {
  const loader = mode === 'received' ? listSponsorshipsByOwner : listSponsorshipsByUser;
  const id = mode === 'received' ? ownerId : userId;
  const { data, loading, error } = useAsyncData(loader, id);

  return (
    <section className="sponsorship-activity-card" aria-labelledby={`sponsorship-activity-${mode}`}>
      <header className="sponsorship-activity-heading">
        <div>
          <p className="profile-block-eyebrow">
            {mode === 'received' ? 'Área do responsável' : 'Seu carinho faz diferença'}
          </p>
          <h2 id={`sponsorship-activity-${mode}`}>
            {mode === 'received' ? 'Apoios recebidos' : 'Meus apadrinhamentos'}
          </h2>
        </div>
        <span className="sponsorship-activity-icon" aria-hidden="true">
          <Heart size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </header>

      {loading ? (
        <p className="sponsorship-activity-message">Carregando os registros...</p>
      ) : error ? (
        <p className="sponsorship-activity-error" role="alert">
          Não foi possível carregar os apadrinhamentos. Tente novamente mais tarde.
        </p>
      ) : data.length === 0 ? (
        <p className="sponsorship-activity-message">
          {mode === 'received'
            ? 'Ainda não há apoios registrados para os seus animais.'
            : 'Você ainda não registrou nenhum apadrinhamento.'}
        </p>
      ) : (
        <ul className="sponsorship-activity-list">
          {data.map((sponsorship) => (
            <li key={sponsorship.id}>
              <span className="sponsorship-activity-copy">
                <Link to={`/animais/${sponsorship.idPet ?? ''}`}>{sponsorship.petName}</Link>
                <small>
                  {SUPPORT_LABELS[sponsorship.type] ?? 'Apoio'} · {describeDetails(sponsorship)} ·{' '}
                  {new Intl.DateTimeFormat('pt-BR').format(new Date(sponsorship.createdAt))}
                </small>
              </span>
              <span className={`sponsorship-activity-status status-${sponsorship.status}`}>
                {sponsorship.status === 'confirmado' ? 'Confirmado' : 'Pendente'}
              </span>
            </li>
          ))}
        </ul>
      )}
      {mode === 'received' && (
        <p className="sponsorship-activity-privacy">
          Os registros mostram o tipo de apoio, sem divulgar os dados pessoais dos padrinhos.
        </p>
      )}
    </section>
  );
}
