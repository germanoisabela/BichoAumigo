import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthBrand, AuthTopbar } from '../components/AuthHeader';
import { Loading } from '../../../shared/components/common/Loading';
import { Footer } from '../../../shared/components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import { completeAuthCallback, getAuthErrorMessage } from '../services/authService';
import './Auth.css';

export function AuthCallback() {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(true);
  const [sessionEstablished, setSessionEstablished] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    completeAuthCallback()
      .then((session) => {
        if (!active) return;

        if (session) {
          setSessionEstablished(true);
        } else {
          setErrorMessage(
            'Não foi possível confirmar o e-mail. O link pode ter expirado ou já ter sido usado.',
          );
        }
      })
      .catch((error) => {
        if (active) setErrorMessage(getAuthErrorMessage(error));
      })
      .finally(() => {
        if (active) setProcessing(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  if (processing || loading || sessionEstablished) {
    return (
      <div className="auth-page">
        <AuthTopbar />
        <main className="login-panel">
          <Loading label="Confirmando seu acesso..." />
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
        <h1>Não foi possível confirmar</h1>
        <p className="auth-feedback" role="alert">
          {errorMessage}
        </p>
        <Link className="auth-submit reset-password-link" to="/entrar">
          Voltar para entrar
        </Link>
      </main>
      <Footer variant="compact" />
    </div>
  );
}
