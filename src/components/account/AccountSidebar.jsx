import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import './AccountSidebar.css';

const NAV_ITEMS = [
  {
    key: 'profile',
    label: 'Dados pessoais',
    organizationLabel: 'Dados da ONG',
    icon: '☺',
    to: '/perfil',
  },
  { key: 'pets', label: 'Meus animais', icon: '🐾', to: '/meus-animais' },
  { key: 'favorites', label: 'Favoritos', icon: '♥', to: '/favoritos' },
  { key: 'settings', label: 'Configurações', icon: '⚙', to: '/configuracoes' },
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
  const location = useLocation();
  const navigate = useNavigate();

  const isOrganization = currentUser?.type === 'organization';
  const name = currentUser?.name || 'Sua conta';
  const initials = initialsFromName(name);
  const publicProfilePath = currentUser?.id ? `/responsavel/${currentUser.id}` : '/perfil';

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
        <p>{isOrganization ? 'Organização de proteção animal' : 'Adotante / protetor'}</p>

        <Link className="account-profile-link" to={publicProfilePath}>
          Ver perfil público <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <nav className="account-nav" aria-label="Atalhos da conta">
        {NAV_ITEMS.map((item) => {
          const label = isOrganization ? (item.organizationLabel ?? item.label) : item.label;

          if (item.key === active) {
            return (
              <span className="account-nav-item is-active" key={item.key} aria-current="page">
                <span aria-hidden="true">{item.icon}</span>
                {label}
              </span>
            );
          }

          return (
            <Link
              className="account-nav-item"
              key={item.key}
              to={item.to}
              state={item.key === 'settings' ? { from: location.pathname } : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              {label}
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
