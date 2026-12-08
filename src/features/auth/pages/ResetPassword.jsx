import { useState } from 'react';
import { Link } from 'react-router';
import { AuthBrand, AuthTopbar } from '../components/AuthHeader';
import { Loading } from '../../../shared/components/common/Loading';
import { Footer } from '../../../shared/components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import { getAuthErrorMessage, updatePassword } from '../services/authService';
import './Auth.css';

export function ResetPassword() {
  const { isAuthenticated, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Confira os dois campos.');
      return;
    }

    setSubmitting(true);

    try {
      await updatePassword(password);
      setSuccess(true);
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="auth-page">
        <AuthTopbar />
        <main className="login-panel">
          <Loading label="Verificando o link..." />
        </main>
        <Footer variant="compact" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-page">
        <AuthTopbar />
        <main className="login-panel">
          <div className="login-brand-lockup">
            <AuthBrand />
          </div>
          <h1>Link inválido ou expirado</h1>
          <p className="auth-feedback">
            Solicite um novo link de recuperação na página de entrada.
          </p>
          <Link className="auth-submit reset-password-link" to="/entrar">
            Voltar para entrar
          </Link>
        </main>
        <Footer variant="compact" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="auth-page">
        <AuthTopbar />
        <main className="login-panel">
          <div className="login-brand-lockup">
            <AuthBrand />
          </div>
          <h1>Senha atualizada</h1>
          <p className="auth-feedback is-success">
            Sua nova senha já está valendo. Você pode continuar navegando.
          </p>
          <Link className="auth-submit reset-password-link" to="/">
            Ir para o início
          </Link>
        </main>
        <Footer variant="compact" />
      </div>
    );
  }

  return (
    <div className="auth-page">
      <AuthTopbar />
      <main className="login-panel">
        <div className="login-brand-lockup">
          <AuthBrand />
        </div>
        <p className="auth-eyebrow">Recuperação de conta</p>
        <h1>Crie uma nova senha</h1>

        <form className="auth-form login-form" onSubmit={handleSubmit}>
          <label className="auth-field password-field">
            <span className="visually-hidden">Nova senha</span>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="new-password"
              placeholder="Digite a nova senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}"
              title="Use ao menos 8 caracteres, com letra maiúscula, minúscula e número."
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </label>

          <label className="auth-field">
            <span className="visually-hidden">Confirmar nova senha</span>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Repita a nova senha"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </label>

          {error && (
            <p className="auth-form-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>

        <p className="auth-switch-copy">
          <Link className="auth-text-button" to="/entrar">
            Voltar para entrar
          </Link>
        </p>
      </main>
      <Footer variant="compact" />
    </div>
  );
}
