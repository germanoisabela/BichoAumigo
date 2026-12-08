import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import {
  getAuthErrorMessage,
  requestEmailChange,
  updatePassword,
} from '../../auth/services/authService';

export function ProfileLoginForm({ email }) {
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [requestingEmail, setRequestingEmail] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  async function handleEmailSubmit(event) {
    event.preventDefault();
    setEmailFeedback(null);

    if (newEmail.trim().toLowerCase() === email?.trim().toLowerCase()) {
      setEmailFeedback({ type: 'error', message: 'Informe um endereço diferente do atual.' });
      return;
    }

    setRequestingEmail(true);
    try {
      await requestEmailChange(newEmail.trim());
      setEmailFeedback({
        type: 'success',
        message:
          'Enviamos um link de confirmação para o novo endereço. O e-mail atual continua ativo até a confirmação.',
      });
      setNewEmail('');
    } catch (error) {
      setEmailFeedback({ type: 'error', message: getAuthErrorMessage(error) });
    } finally {
      setRequestingEmail(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordFeedback(null);

    if (newPassword.length < 8) {
      setPasswordFeedback({ type: 'error', message: 'Use uma senha com pelo menos 8 caracteres.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', message: 'As senhas não coincidem.' });
      return;
    }

    setUpdatingPassword(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({ type: 'success', message: 'Senha atualizada com sucesso.' });
    } catch (error) {
      setPasswordFeedback({ type: 'error', message: getAuthErrorMessage(error) });
    } finally {
      setUpdatingPassword(false);
    }
  }

  return (
    <section
      className="profile-editor-card profile-security-card"
      id="profile-security"
      aria-labelledby="profile-security-title"
    >
      <header className="profile-block-heading">
        <div>
          <p className="profile-block-eyebrow">Acesso à conta</p>
          <h2 id="profile-security-title">Login e segurança</h2>
        </div>
        <span className="profile-block-icon" aria-hidden="true">
          <LockKeyhole size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </header>

      <form className="profile-security-form" onSubmit={handleEmailSubmit}>
        <label className="profile-form-field">
          <span>E-mail cadastrado</span>
          <input type="email" value={email ?? ''} readOnly />
        </label>
        <div className="profile-change-email-row">
          <label className="profile-form-field">
            <span>Novo e-mail</span>
            <input
              type="email"
              autoComplete="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder="Digite o novo endereço"
              required
            />
          </label>
          <button className="profile-button-secondary" type="submit" disabled={requestingEmail}>
            {requestingEmail ? 'Enviando...' : 'Solicitar alteração de e-mail'}
          </button>
        </div>
        {emailFeedback && (
          <p
            className={`profile-form-feedback is-${emailFeedback.type}`}
            role={emailFeedback.type === 'error' ? 'alert' : 'status'}
          >
            {emailFeedback.message}
          </p>
        )}
      </form>

      <div className="profile-security-divider" />

      <form className="profile-security-form" onSubmit={handlePasswordSubmit}>
        <div className="profile-security-heading">
          <h3>Alterar senha</h3>
          <button
            className="profile-password-toggle"
            type="button"
            aria-pressed={showPasswords}
            onClick={() => setShowPasswords((visible) => !visible)}
          >
            {showPasswords ? 'Ocultar senhas' : 'Mostrar senhas'}
          </button>
        </div>
        <div className="profile-form-grid">
          <label className="profile-form-field">
            <span>Nova senha</span>
            <input
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
          </label>
          <label className="profile-form-field">
            <span>Confirmar nova senha</span>
            <input
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </label>
        </div>
        {passwordFeedback && (
          <p
            className={`profile-form-feedback is-${passwordFeedback.type}`}
            role={passwordFeedback.type === 'error' ? 'alert' : 'status'}
          >
            {passwordFeedback.message}
          </p>
        )}
        <div className="profile-form-actions">
          <button className="profile-button-primary" type="submit" disabled={updatingPassword}>
            {updatingPassword ? 'Atualizando...' : 'Atualizar senha'}
          </button>
        </div>
      </form>
    </section>
  );
}
