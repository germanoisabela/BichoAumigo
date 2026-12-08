import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  PawPrint,
  ShieldCheck,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { initialsFromName } from '../utils/admin';
import './AdminLayout.css';

const NAV_ITEMS = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/ongs', label: 'ONGs e protetores', icon: Building2 },
  { to: '/admin/pets', label: 'Animais', icon: PawPrint },
  { to: '/admin/usuarios', label: 'Usuários', icon: Users },
  { to: '/admin/catalogo', label: 'Catálogo', icon: Tags },
];

export function AdminLayout() {
  const { currentUser, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      navigate('/entrar', { replace: true });
    }
  }

  return (
    <div className="admin-shell">
      <aside
        className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}
        aria-label="Menu administrativo"
      >
        <div className="admin-sidebar-head">
          <Link className="admin-brand" to="/admin" aria-label="BichoAumigo, painel administrativo">
            <span className="admin-brand-mark" aria-hidden="true">
              🐾
            </span>
            <span>
              Bicho<span>Aumigo</span>
              <small>Admin</small>
            </span>
          </Link>

          <button
            className="admin-sidebar-close"
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fechar menu"
          >
            <X size={19} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <Link className="admin-back-site" to="/" onClick={() => setMenuOpen(false)}>
          <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" /> Voltar ao site
        </Link>

        <nav className="admin-nav" aria-label="Seções do painel">
          {NAV_ITEMS.map((item) => (
            <NavLink
              className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
              end={item.end}
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
            >
              <span className="admin-nav-icon" aria-hidden="true">
                <item.icon size={18} strokeWidth={1.8} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-spacer" />

        <div className="admin-sidebar-user">
          <span className="admin-user-avatar" aria-hidden="true">
            {currentUser?.image ? (
              <img src={currentUser.image} alt="" />
            ) : (
              initialsFromName(currentUser?.name) || <ShieldCheck size={18} strokeWidth={1.8} />
            )}
          </span>
          <span className="admin-user-copy">
            <strong>{currentUser?.name || 'Administrador'}</strong>
            <small>
              <ShieldCheck size={11} strokeWidth={2} aria-hidden="true" /> Administrador
            </small>
          </span>
        </div>

        <button className="admin-sidebar-signout" type="button" onClick={handleSignOut}>
          <LogOut size={16} strokeWidth={1.8} aria-hidden="true" /> Sair da conta
        </button>
      </aside>

      {menuOpen && (
        <button
          className="admin-sidebar-overlay"
          type="button"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="admin-content">
        <header className="admin-mobile-topbar">
          <button
            className="admin-mobile-menu"
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu administrativo"
          >
            <Menu size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <Link className="admin-mobile-brand" to="/admin">
            Bicho<span>Aumigo</span> <small>Admin</small>
          </Link>
          <Link className="admin-mobile-site" to="/">
            Site
          </Link>
        </header>

        <div className="admin-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
