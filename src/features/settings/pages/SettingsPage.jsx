import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck } from 'lucide-react';
import { AccountSidebar } from '../../account/components/AccountSidebar';
import { ProfileLoginForm } from '../../account/components/ProfileLoginForm';
import { DeleteAccountModal } from '../components/DeleteAccountModal';
import { SettingsSectionCard } from '../components/SettingsSectionCard';
import { SettingsToggleItem } from '../components/SettingsToggleItem';
import { useAuth } from '../../auth/hooks/useAuth';
import {
  getAuthErrorMessage,
  requestAccountDeletion,
  signOutOtherSessions,
} from '../../auth/services/authService';
import { createDefaultSettings, loadSettings, saveSettings } from '../services/settingsService';
import '../../account/pages/Profile.css';
import './SettingsPage.css';

const NOTIFICATION_GROUPS = [
  {
    key: 'adoptionRequests',
    title: 'Pedidos de adoção',
    description: 'Atualizações sobre pedidos relacionados aos seus animais.',
  },
  {
    key: 'interestedMessages',
    title: 'Mensagens de interessados',
    description: 'Avisos quando alguém quiser conversar sobre um pet.',
  },
  {
    key: 'newPets',
    title: 'Novos animais disponíveis',
    description: 'Novos anúncios que podem combinar com sua busca.',
  },
];

export function SettingsPage() {
  const { session, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const userId = session?.user?.id;
  const [settings, setSettings] = useState(() => {
    if (!userId) return createDefaultSettings();

    try {
      return loadSettings(userId);
    } catch (error) {
      console.error('Não foi possível carregar as configurações salvas.', error);
      return createDefaultSettings();
    }
  });
  const [feedback, setFeedback] = useState(null);
  const [endingSessions, setEndingSessions] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [submittingDeletion, setSubmittingDeletion] = useState(false);
  const [deletionError, setDeletionError] = useState('');

  const requestedReturnPath = location.state?.from;
  const returnPath =
    typeof requestedReturnPath === 'string' &&
    requestedReturnPath.startsWith('/') &&
    !requestedReturnPath.startsWith('//')
      ? requestedReturnPath
      : '/';

  function updateSetting(group, key, value) {
    const nextSettings = {
      ...settings,
      [group]: { ...settings[group], [key]: value },
    };

    setSettings(nextSettings);
    if (group === 'accessibility' && key === 'reduceMotion') {
      document.documentElement.dataset.reduceMotion = String(value);
    }

    try {
      saveSettings(userId, nextSettings);
      setFeedback({ type: 'success', message: 'Preferência salva neste dispositivo.' });
    } catch (error) {
      console.error('Não foi possível salvar a preferência.', error);
      setFeedback({
        type: 'error',
        message: 'A preferência mudou nesta tela, mas não foi possível salvá-la neste dispositivo.',
      });
    }
  }

  async function handleEndOtherSessions() {
    setEndingSessions(true);
    setFeedback(null);

    try {
      await signOutOtherSessions();
      setFeedback({
        type: 'success',
        message: 'As outras sessões foram encerradas. Esta sessão continua ativa.',
      });
    } catch (error) {
      console.error('Não foi possível encerrar as outras sessões.', error);
      setFeedback({ type: 'error', message: getAuthErrorMessage(error) });
    } finally {
      setEndingSessions(false);
    }
  }

  async function handleDeletionRequest() {
    setSubmittingDeletion(true);
    setDeletionError('');

    try {
      await requestAccountDeletion();
      setDeleteDialogOpen(false);
      setFeedback({
        type: 'success',
        message: 'Sua solicitação de exclusão foi registrada para análise.',
      });
    } catch (error) {
      console.error('Não foi possível registrar a solicitação de exclusão.', error);
      setDeletionError(
        error?.code === 'PGRST202' || error?.code === '42883'
          ? 'A solicitação ainda não está disponível. Execute a versão atual de supabase/setup.sql no Supabase e tente novamente.'
          : getAuthErrorMessage(error),
      );
    } finally {
      setSubmittingDeletion(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    navigate('/entrar', { replace: true });
  }

  return (
    <main className="profile-edit-page settings-page">
      <Link className="profile-edit-back" to={returnPath}>
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar
      </Link>

      <header className="settings-page-heading">
        <p className="section-eyebrow">Minha conta</p>
        <h1>Configurações</h1>
        <p>Gerencie seu acesso, suas preferências e a privacidade da sua conta.</p>
      </header>

      <div className="profile-edit-layout">
        <AccountSidebar active="settings" />
        <div className="settings-content">
          {feedback && (
            <p
              className={`profile-form-feedback is-${feedback.type}`}
              role={feedback.type === 'error' ? 'alert' : 'status'}
            >
              {feedback.message}
            </p>
          )}

          <SettingsSectionCard
            id="settings-security"
            title="Conta e segurança"
            description="Acompanhe a confirmação do seu e-mail e mantenha seu acesso protegido."
          >
            <div className="settings-security-status">
              <span className="settings-status-icon" aria-hidden="true">
                {session?.user?.email_confirmed_at ? (
                  <CircleCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
              </span>
              <div>
                <strong>
                  {session?.user?.email_confirmed_at
                    ? 'E-mail verificado'
                    : 'E-mail não verificado'}
                </strong>
                <span>{session?.user?.email || 'Nenhum e-mail disponível'}</span>
              </div>
              <span
                className={`settings-status-badge ${
                  session?.user?.email_confirmed_at ? 'is-verified' : 'is-pending'
                }`}
              >
                {session?.user?.email_confirmed_at ? 'Verificado' : 'Pendente'}
              </span>
            </div>
            <button
              className="profile-button-secondary settings-session-button"
              type="button"
              onClick={handleEndOtherSessions}
              disabled={endingSessions}
            >
              {endingSessions ? 'Encerrando...' : 'Encerrar sessões em outros dispositivos'}
            </button>
            <p className="settings-help-text">
              Você permanecerá conectado neste dispositivo. Talvez seja necessário entrar novamente
              nos demais.
            </p>
            <ProfileLoginForm email={session?.user?.email} />
          </SettingsSectionCard>

          <SettingsSectionCard
            id="settings-notifications"
            title="Notificações e alertas"
            description="As preferências abaixo ficam salvas neste dispositivo; o envio de avisos ainda não está integrado."
          >
            <div className="settings-notification-grid">
              {NOTIFICATION_GROUPS.map((group) => (
                <div className="settings-notification-group" key={group.key}>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                  <SettingsToggleItem
                    id={`${group.key}-email`}
                    label="E-mail"
                    checked={settings.notifications[`${group.key}Email`]}
                    onChange={(value) => updateSetting('notifications', `${group.key}Email`, value)}
                  />
                  <SettingsToggleItem
                    id={`${group.key}-push`}
                    label="Notificação no navegador"
                    checked={settings.notifications[`${group.key}Push`]}
                    onChange={(value) => updateSetting('notifications', `${group.key}Push`, value)}
                  />
                </div>
              ))}
            </div>
          </SettingsSectionCard>

          <SettingsSectionCard
            id="settings-privacy"
            title="Privacidade e visibilidade"
            description="Estas opções são apenas locais nesta versão e ainda não alteram o que aparece nos anúncios públicos."
          >
            <SettingsToggleItem
              id="settings-show-phone"
              label="Exibir telefone ou WhatsApp nos anúncios"
              description="O controle de visibilidade no servidor ainda não está conectado."
              checked={settings.privacy.showPhoneInAds}
              onChange={(value) => updateSetting('privacy', 'showPhoneInAds', value)}
            />
            <SettingsToggleItem
              id="settings-show-location"
              label="Exibir localização aproximada"
              description="A plataforma exibe apenas bairro e cidade, nunca o endereço exato."
              checked={settings.privacy.showApproximateLocation}
              onChange={(value) => updateSetting('privacy', 'showApproximateLocation', value)}
            />
          </SettingsSectionCard>

          <SettingsSectionCard
            id="settings-preferences"
            title="Preferências do sistema"
            description="O tema atual é creme e âmbar. A redução de movimento afeta a interface e fica salva neste dispositivo."
          >
            <div className="settings-system-row">
              <div>
                <strong>Idioma</strong>
                <span>Português (Brasil)</span>
              </div>
              <span className="settings-current-value">Padrão</span>
            </div>
            <SettingsToggleItem
              id="settings-reduce-motion"
              label="Reduzir animações"
              description="Diminui transições e movimentos da interface."
              checked={settings.accessibility.reduceMotion}
              onChange={(value) => updateSetting('accessibility', 'reduceMotion', value)}
            />
            <div className="settings-system-row">
              <div>
                <strong>Gerenciar meus dados</strong>
                <span>Revise ou atualize suas informações de perfil.</span>
              </div>
              <Link to="/perfil" state={{ from: '/configuracoes' }}>
                Editar perfil <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </SettingsSectionCard>

          <SettingsSectionCard
            id="settings-help"
            title="Ajuda e institucional"
            description="Encontre orientações e informações sobre a plataforma."
          >
            <Link className="settings-link-row" to="/duvidas">
              Central de Ajuda e Dúvidas Frequentes <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link className="settings-document-row" to="/privacidade">
              <span>Política de Privacidade</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link className="settings-document-row" to="/termos-de-uso">
              <span>Termos de Uso</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <div className="settings-about">
              <strong>Sobre o projeto</strong>
              <p>
                O BichoAumigo aproxima pessoas interessadas em adoção responsável de animais,
                abrigos e protetores.
              </p>
            </div>
          </SettingsSectionCard>

          <SettingsSectionCard
            id="settings-danger"
            title="Zona de perigo"
            description="Ações relacionadas ao encerramento e à exclusão da sua conta."
            className="settings-danger-section"
          >
            <div className="settings-danger-row">
              <div>
                <strong>Sair da conta</strong>
                <span>Encerre sua sessão neste dispositivo.</span>
              </div>
              <button className="profile-button-secondary" type="button" onClick={handleSignOut}>
                Sair
              </button>
            </div>
            <div className="settings-danger-row">
              <div>
                <strong>Solicitar exclusão da conta</strong>
                <span>A solicitação precisa ser analisada antes de remover seus dados.</span>
              </div>
              <button
                className="settings-danger-button"
                type="button"
                onClick={() => {
                  setDeletionError('');
                  setDeleteDialogOpen(true);
                }}
              >
                Solicitar exclusão
              </button>
            </div>
          </SettingsSectionCard>
        </div>
      </div>

      <DeleteAccountModal
        open={deleteDialogOpen}
        loading={submittingDeletion}
        error={deletionError}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeletionRequest}
      />
    </main>
  );
}
