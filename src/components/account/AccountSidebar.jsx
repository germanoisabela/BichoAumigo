import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import './AccountSidebar.css';

const NAV_ITEMS = [
  { key: 'profile', label: 'Dados pessoais', icon: '☺', to: '/perfil' },
  { key: 'pets', label: 'Animais cadastrados', icon: '🐾', to: '/meus-animais' },
  { key: 'favorites', label: 'Favoritos', icon: '♥', to: '/favoritos' },
  { key: 'settings', label: 'Configurações', icon: '⚙', disabled: true },
];

function initialsFromName(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

// Card de conta + atalhos usados nas telas de gestão do responsável.
export function AccountSidebar({ active = 'pets' }) {
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();

  const isOrganization = currentUser?.type === 'organization';
  const name = currentUser?.name || 'Sua conta';
  const initials = initialsFromName(name);

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      navigate('/entrar', { replace: true });
    }
  }

  return (
    <aside className="account-sidebar" aria-label="Minha conta">
      <div className="account-card">
        <div className="account-avatar">
          {currentUser?.image ? (
            <img src={currentUser.image} alt="" />
          ) : (
            <span aria-hidden="true">{initials || '🐾'}</span>
          )}
        </div>

        <p className="section-eyebrow">{isOrganization ? 'Minha ONG' : 'Minha conta'}</p>
        <h2>{name}</h2>
        <p>{isOrganization ? 'Organização de proteção animal' : 'Protetor independente'}</p>

        <Link className="account-profile-link" to="/perfil">
          Ver perfil público <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <nav className="account-nav" aria-label="Atalhos da conta">
        {NAV_ITEMS.map((item) => {
          if (item.disabled) {
            return (
              <span className="account-nav-item is-disabled" key={item.key} aria-disabled="true">
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
                <small>em breve</small>
              </span>
            );
          }

          if (item.key === active) {
            return (
              <span className="account-nav-item is-active" key={item.key} aria-current="page">
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </span>
            );
          }

          return (
            <Link className="account-nav-item" key={item.key} to={item.to}>
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button className="account-signout" type="button" onClick={handleSignOut}>
        <span aria-hidden="true">↪</span> Sair da conta
      </button>
    </aside>
  );
}
