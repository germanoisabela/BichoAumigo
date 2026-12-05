import { Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { ScrollManager } from './components/common/ScrollManager';
import { CreatePet } from './pages/CreatePet';
import { Favorites } from './pages/Favorites';
import { Faq } from './pages/Faq';
import { CategoryPetsPage } from './pages/CategoryPetsPage';
import { Home } from './pages/Home';
import { AuthCallback } from './pages/AuthCallback';
import { Login } from './pages/Login';
import { ManagedPets } from './pages/ManagedPets';
import { NotFound } from './pages/NotFound';
import { Organizations } from './pages/Organizations';
import { OwnerDetails } from './pages/OwnerDetails';
import { PetDetails } from './pages/PetDetails';
import { Profile } from './pages/Profile';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Register } from './pages/Register';
import { ResetPassword } from './pages/ResetPassword';
import { SettingsPage } from './pages/SettingsPage';
import { TermsOfUse } from './pages/TermsOfUse';

// Mapa de rotas do site (endereço → página).
function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        {/* Telas públicas de autenticação */}
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/confirmar-email" element={<AuthCallback />} />
        <Route path="/login" element={<Login />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/redefinir-senha" element={<ResetPassword />} />

        {/* Páginas públicas usam o cabeçalho/rodapé e permitem acesso sem sessão. */}
        <Route element={<AppLayout />}>
          <Route path="/duvidas" element={<Faq />} />
          <Route path="/privacidade" element={<PrivacyPolicy />} />
          <Route path="/termos-de-uso" element={<TermsOfUse />} />
          <Route path="animais/:id" element={<PetDetails />} />
        </Route>

        {/* Páginas que exigem estar logado. Para tornar alguma pública, mova a <Route> para fora deste grupo. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="categorias/:slug" element={<CategoryPetsPage />} />
            <Route path="ongs" element={<Organizations />} />
            <Route path="responsavel/:id" element={<OwnerDetails />} />
            <Route path="cadastrar-animal" element={<CreatePet />} />
            <Route path="meus-animais" element={<ManagedPets />} />
            <Route path="favoritos" element={<Favorites />} />
            <Route path="perfil" element={<Profile />} />
            <Route path="configuracoes" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Qualquer outro endereço */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
