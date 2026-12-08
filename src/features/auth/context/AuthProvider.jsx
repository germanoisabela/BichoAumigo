import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getSession,
  register as registerRequest,
  signIn as signInRequest,
  signOut as signOutRequest,
  subscribeToAuthChanges,
} from '../services/authService';
import { getProfileByAuthUserId } from '../../account/services/profilesService';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Guarda a sessão do Supabase e busca o perfil correspondente em public.usuarios.
  const applySession = useCallback(async (nextSession) => {
    setSession(nextSession);

    if (!nextSession?.user) {
      setCurrentUser(null);
      return;
    }

    try {
      const profile = await getProfileByAuthUserId(nextSession.user.id);
      setCurrentUser(profile);
    } catch (error) {
      // A sessão continua válida mesmo se o perfil não carregar (por exemplo,
      // se o trigger de cadastro ainda não foi executado no Supabase).
      console.error('Não foi possível carregar o perfil do usuário.', error);
      setCurrentUser(null);
    }
  }, []);

  const authUserId = session?.user?.id;
  const refreshProfile = useCallback(async () => {
    if (!authUserId) {
      throw new Error('Não há uma sessão ativa para atualizar o perfil.');
    }

    const profile = await getProfileByAuthUserId(authUserId);
    setCurrentUser(profile);
    return profile;
  }, [authUserId]);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const initialSession = await getSession();
        if (!active) return;
        await applySession(initialSession);
      } catch (error) {
        console.error('Não foi possível restaurar a sessão.', error);
        if (active) {
          setSession(null);
          setCurrentUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();

    const unsubscribe = subscribeToAuthChanges((event, nextSession) => {
      // O callback do Supabase roda dentro do lock interno de autenticação.
      // Adiar evita deadlock ao buscar o perfil usando o mesmo cliente. Os
      // eventos de outras abas também atualizam a sessão e liberam as rotas.
      if (event === 'INITIAL_SESSION') return;

      setTimeout(() => {
        if (!active) return;

        applySession(nextSession)
          .catch((error) => {
            console.error('Não foi possível atualizar a sessão.', error);
          })
          .finally(() => {
            if (active) setLoading(false);
          });
      }, 0);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [applySession]);

  const signIn = useCallback(
    async (credentials) => {
      const nextSession = await signInRequest(credentials);
      await applySession(nextSession);
      setLoading(false);
      return nextSession;
    },
    [applySession],
  );

  const register = useCallback(
    async (values) => {
      const result = await registerRequest(values);

      if (result.session) {
        await applySession(result.session);
      }

      setLoading(false);
      return result;
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    try {
      await signOutRequest();
    } catch (error) {
      console.error('Não foi possível encerrar a sessão no servidor.', error);
    } finally {
      // Limpa a sessão local mesmo se o servidor estiver indisponível.
      await applySession(null);
      setLoading(false);
    }
  }, [applySession]);

  const isAdmin = currentUser?.role === 'admin' && currentUser?.active !== false;

  const value = useMemo(
    () => ({
      currentUser,
      session,
      loading,
      isAuthenticated: session !== null,
      isAdmin,
      signIn,
      register,
      signOut,
      refreshProfile,
    }),
    [currentUser, session, loading, isAdmin, signIn, register, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
