import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { AuthBrand, AuthTopbar } from '../components/AuthHeader';
import { Loading } from '../components/Loading';
import { useAuth } from '../hooks/useAuth';
import { getAuthErrorMessage, requestPasswordReset } from '../services/authService';
import './Auth.css';

export function Login() {
  const { isAuthenticated, loading, signIn } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState('error');

  // Já está logado? Vai direto para a página que queria abrir (ou para a home).
  if (loading) {
    return (
      <div className="auth-page">
        <AuthTopbar />
        <main className="login-panel">
          <Loading label="Verificando sua sessão..." />
        </main>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={location.state?.from ?? '/'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setMessageKind('error');
    setSubmitting(true);

    try {
      await signIn({ email: email.trim(), password });
    } catch (error) {
      setMessage(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setMessage('');
    setMessageKind('error');

    if (!email.trim()) {
      setMessage('Digite seu e-mail no campo acima para receber o link de recuperação.');
      return;
    }

    setResetting(true);

    try {
      await requestPasswordReset(email.trim());
      setMessageKind('success');
      setMessage(
        'Se este e-mail estiver cadastrado, você receberá um link para redefinir a senha.',
      );
    } catch (error) {
      setMessage(getAuthErrorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="auth-page">
      <AuthTopbar />
      <main className="login-panel">
        <div className="login-brand-lockup">
          <AuthBrand />
        </div>
        <p className="auth-eyebrow">Seu próximo encontro começa aqui</p>
        <h1>Entre na sua conta</h1>

        <form className="auth-form login-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span className="visually-hidden">E-mail</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="auth-field password-field">
            <span className="visually-hidden">Senha</span>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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

          <button
            className="forgot-password"
            type="button"
            onClick={handleForgotPassword}
            disabled={submitting || resetting}
          >
            {resetting ? 'Enviando link...' : 'Esqueci minha senha'}
          </button>

          {message && (
            <p
              className={`auth-feedback${messageKind === 'success' ? ' is-success' : ''}`}
              role="status"
            >
              {message}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={submitting || resetting}>
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth-switch-copy">
          Ainda não tem conta?{' '}
          <Link className="auth-text-button" to="/cadastro">
            Criar conta
          </Link>
        </p>
        <p className="auth-legal-copy">
          Ao continuar, você concorda com os termos de uso e a política de privacidade.
        </p>
      </main>
    </div>
  );
}
