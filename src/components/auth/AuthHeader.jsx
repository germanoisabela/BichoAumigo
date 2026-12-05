import { Link } from 'react-router';
import { ShieldCheck } from 'lucide-react';

export function AuthBrand() {
  return (
    <Link className="auth-brand" to="/entrar" aria-label="BichoAumigo">
      <span aria-hidden="true">🐾</span> BichoAumigo
    </Link>
  );
}

export function AuthTopbar() {
  return (
    <header className="auth-topbar">
      <AuthBrand />
      <span className="secure-label">
        <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" /> Ambiente
        <br />
        seguro
      </span>
    </header>
  );
}
