import { Link } from 'react-router';
import { ArrowRight, Heart, PawPrint } from 'lucide-react';

export function ProfileQuickStats({ favoriteCount, petCount, petsLoading, petsError }) {
  const stats = [
    {
      label: 'Animais favoritados',
      value: favoriteCount,
      detail: 'Veja os pets que você salvou.',
      to: '/favoritos',
      icon: Heart,
    },
    {
      label: 'Meus animais cadastrados',
      value: petsError ? '—' : petsLoading ? '…' : petCount,
      detail: petsError ? 'Não foi possível carregar agora.' : 'Gerencie seus anúncios.',
      to: '/meus-animais',
      icon: PawPrint,
    },
    {
      label: 'Adoções e apadrinhamentos',
      value: 'Direto',
      detail: 'Combine com a ONG ou o protetor.',
      to: '/ongs',
      icon: Heart,
    },
  ];

  return (
    <section className="profile-quick-stats" aria-labelledby="profile-quick-stats-title">
      <div className="profile-quick-stats-heading">
        <div>
          <p className="profile-block-eyebrow">A um clique</p>
          <h2 id="profile-quick-stats-title">Seus atalhos</h2>
        </div>
      </div>
      {petsError && (
        <p className="profile-form-feedback is-error" role="alert">
          Não foi possível carregar a quantidade de animais cadastrados.
        </p>
      )}
      <div className="profile-quick-stats-grid">
        {stats.map((stat) => (
          <Link className="profile-quick-stat" to={stat.to} key={stat.label}>
            <span className="profile-quick-stat-icon" aria-hidden="true">
              <stat.icon size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="profile-quick-stat-copy">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.detail}</small>
            </span>
            <span className="profile-quick-stat-arrow" aria-hidden="true">
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
