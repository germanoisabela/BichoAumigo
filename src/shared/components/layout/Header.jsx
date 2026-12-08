import { Link, useLocation, useNavigate } from 'react-router';
import { Heart, LogIn, LogOut, Search, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { useFavorites } from '../../../features/favorites/hooks/useFavorites';
import './Header.css';

const ORGANIZATIONS_PATH = '/ongs';

export function Header({ search, onSearchChange }) {
  const { isAuthenticated, isAdmin, signOut } = useAuth();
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
            <Heart size={20} strokeWidth={1.75} aria-hidden="true" />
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
          <Search size={18} strokeWidth={1.75} aria-hidden="true" />
        </label>

        <div className="header-actions">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  className="login-button admin-header-link"
                  to="/admin"
                  aria-label="Painel Admin"
                  title="Painel Admin"
                >
                  <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" /> Painel Admin
                </Link>
              )}
              <Link
                className="login-button"
                to="/perfil"
                aria-label="Meu perfil"
                title="Meu perfil"
              >
                <UserRound size={16} strokeWidth={1.75} aria-hidden="true" /> Meu perfil
              </Link>
              <button
                type="button"
                className="login-button"
                onClick={handleSignOut}
                aria-label="Sair da conta"
                title="Sair da conta"
              >
                <LogOut size={16} strokeWidth={1.75} aria-hidden="true" /> Sair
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
                <Heart size={20} strokeWidth={1.75} aria-hidden="true" />
                {favoritesCount > 0 && (
                  <span className="favorite-count" aria-hidden="true">
                    {favoritesCount > 99 ? '99+' : favoritesCount}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <Link className="login-button" to="/entrar" aria-label="Entrar" title="Entrar">
              <LogIn size={16} strokeWidth={1.75} aria-hidden="true" /> Entrar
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
              <Settings size={18} strokeWidth={1.75} aria-hidden="true" />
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
