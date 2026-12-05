import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useFavorites } from '../../hooks/useFavorites';
import './Header.css';

const ORGANIZATIONS_PATH = '/ongs';

export function Header({ search, onSearchChange }) {
  const { isAuthenticated, signOut } = useAuth();
  const { count: favoritesCount } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      navigate('/entrar', { replace: true });
    }
  }

  if (location.pathname === '/perfil') {
    return (
      <header className="site-header profile-edit-header">
        <div className="profile-edit-header-inner">
          <span aria-hidden="true" />
          <Link className="brand" to="/" aria-label="BichoAumigo, início">
            <span className="brand-mark" aria-hidden="true">
              🐾
            </span>
            <span>
              Bicho<span>Aumigo</span>
            </span>
          </Link>
          <Link
            className="profile-edit-favorite"
            to="/favoritos"
            aria-label={
              favoritesCount > 0
                ? `Favoritos, ${favoritesCount} ${favoritesCount === 1 ? 'animal salvo' : 'animais salvos'}`
                : 'Favoritos'
            }
          >
            <span aria-hidden="true">♥</span>
            {favoritesCount > 0 && <small aria-hidden="true">{favoritesCount}</small>}
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <Link className="brand" to="/" aria-label="BichoAumigo, início">
          <span className="brand-mark" aria-hidden="true">
            🐾
          </span>
          <span>
            Bicho<span>Aumigo</span>
          </span>
        </Link>

        <label className="header-search">
          <span className="visually-hidden">Buscar pets</span>
          <input
            type="search"
            placeholder="Buscar um pet"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <span aria-hidden="true">⌕</span>
        </label>

        <div className="header-actions">
          {isAuthenticated ? (
            <>
              <Link
                className="login-button"
                to="/perfil"
                aria-label="Meu perfil"
                title="Meu perfil"
              >
                <span aria-hidden="true">☺</span> Meu perfil
              </Link>
              <button
                type="button"
                className="login-button"
                onClick={handleSignOut}
                aria-label="Sair da conta"
                title="Sair da conta"
              >
                <span aria-hidden="true">↪</span> Sair
              </button>
              <Link
                className="favorite-button"
                to="/favoritos"
                aria-label={
                  favoritesCount > 0
                    ? `Favoritos, ${favoritesCount} ${
                        favoritesCount === 1 ? 'animal salvo' : 'animais salvos'
                      }`
                    : 'Favoritos'
                }
              >
                <span aria-hidden="true">♥</span>
                {favoritesCount > 0 && (
                  <span className="favorite-count" aria-hidden="true">
                    {favoritesCount > 99 ? '99+' : favoritesCount}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <Link className="login-button" to="/entrar" aria-label="Entrar" title="Entrar">
              <span aria-hidden="true">↪</span> Entrar
            </Link>
          )}
          {isAuthenticated && location.pathname === '/' && (
            <Link
              className="settings-button"
              to="/configuracoes"
              state={{ from: location.pathname }}
              aria-label="Configurações"
              title="Configurações"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3.2" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.6 2.77-.08-.02a1.7 1.7 0 0 0-1.8.48l-.06.06h-3.2l-.04-.08a1.7 1.7 0 0 0-1.53-1.02h-.1l-2.77-1.6.02-.08a1.7 1.7 0 0 0-.48-1.8l-.06-.06v-3.2l.08-.04a1.7 1.7 0 0 0 1.02-1.53v-.1l1.6-2.77.08.02a1.7 1.7 0 0 0 1.8-.48l.06-.06h3.2l.04.08a1.7 1.7 0 0 0 1.53 1.02h.1l2.77 1.6-.02.08a1.7 1.7 0 0 0 .48 1.8l.06.06v3.2l-.08.04a1.7 1.7 0 0 0-1.02 1.53" />
              </svg>
            </Link>
          )}
        </div>
      </div>

      <nav className="main-nav" aria-label="Navegação principal">
        <Link to="/">Início</Link>
        <Link to="/#pets">Animais</Link>
        <Link to={ORGANIZATIONS_PATH}>ONGs</Link>
        <Link to="/meus-animais">Meus animais</Link>
        <Link to="/duvidas">Dúvidas</Link>
        <Link to="/#pets" className="nav-cta">
          Quero adotar
        </Link>
        <Link to="/cadastrar-animal" className="nav-cta nav-cta-filled">
          Cadastrar animal
        </Link>
      </nav>
    </header>
  );
}
