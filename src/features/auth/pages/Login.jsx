import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { AuthBrand, AuthTopbar } from '../components/AuthHeader';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { Loading } from '../../../shared/components/common/Loading';
import { Footer } from '../../../shared/components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import {
  getAuthErrorMessage,
  requestPasswordReset,
  signInWithGoogle,
} from '../services/authService';
import './Auth.css';

export function Login() {
  const { isAuthenticated, loading, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const oauthError = new URLSearchParams(location.search).get('error');
  const oauthErrorMessage =
    oauthError === 'access_denied'
      ? 'A conexão com o Google foi cancelada. Você pode tentar novamente.'
      : oauthError
        ? 'Não foi possível concluir o login com o Google. Tente novamente.'
        : '';
  const visibleErrorMessage = errorMessage || oauthErrorMessage;

  function clearOAuthError() {
    if (!oauthError) return;

    navigate(
      { pathname: location.pathname, hash: location.hash },
      { replace: true, state: location.state },
    );
  }

  // Já está logado? Vai direto para a página que queria abrir (ou para a home).
  if (loading) {
    return (
      <div className="auth-page login-page">
        <AuthTopbar />
        <main className="login-panel">
          <Loading label="Confirmando seu acesso..." />
        </main>
        <Footer variant="compact" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearOAuthError();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      await signIn({ email: email.trim(), password });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleLogin() {
    clearOAuthError();
    setErrorMessage('');
    setSuccessMessage('');
    setIsGoogleLoading(true);

    try {
      await signInWithGoogle();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
      setIsGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    clearOAuthError();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage('Digite seu e-mail no campo acima para receber o link de recuperação.');
      return;
    }

    setResetting(true);

    try {
      await requestPasswordReset(email.trim());
      setSuccessMessage(
        'Se este e-mail estiver cadastrado, você receberá um link para redefinir a senha.',
      );
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="auth-page login-page">
      <AuthTopbar />
      <main className="login-panel">
        <div className="login-brand-lockup">
          <AuthBrand />
        </div>
        <p className="auth-eyebrow">Seu próximo encontro começa aqui</p>
        <h1>Entre na sua conta</h1>

        <form
          className="auth-form login-form"
          onSubmit={handleSubmit}
          aria-busy={isLoading || isGoogleLoading}
        >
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
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showPassword}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </label>

          <button
            className="forgot-password"
            type="button"
            onClick={handleForgotPassword}
            disabled={isLoading || isGoogleLoading || resetting}
          >
            {resetting ? 'Enviando link...' : 'Esqueci minha senha'}
          </button>

          {visibleErrorMessage && (
            <p className="auth-feedback" role="alert">
              {visibleErrorMessage}
            </p>
          )}
          {successMessage && (
            <p className="auth-feedback is-success" role="status">
              {successMessage}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={isLoading || isGoogleLoading || resetting}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>

          <div className="auth-divider" role="separator" aria-label="ou">
            <span>ou</span>
          </div>

          <GoogleAuthButton
            onClick={handleGoogleLogin}
            loading={isGoogleLoading}
            disabled={isLoading || resetting}
          />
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
      <Footer variant="compact" />
    </div>
  );
}
