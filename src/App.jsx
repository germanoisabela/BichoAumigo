import { Route, Routes } from 'react-router';
import { AdminLayout } from './features/admin/components/AdminLayout';
import { AppLayout } from './shared/components/layout/AppLayout';
import { AdminRoute } from './features/admin/routing/AdminRoute';
import { ProtectedRoute } from './features/auth/routing/ProtectedRoute';
import { ScrollManager } from './shared/components/common/ScrollManager';
import { AdminCatalogPage } from './features/admin/pages/AdminCatalogPage';
import { AdminDashboard } from './features/admin/pages/AdminDashboard';
import { AdminOngsPage } from './features/admin/pages/AdminOngsPage';
import { AdminPetsPage } from './features/admin/pages/AdminPetsPage';
import { AdminUsersPage } from './features/admin/pages/AdminUsersPage';
import { CreatePet } from './features/pets/pages/CreatePet';
import { Favorites } from './features/favorites/pages/Favorites';
import { Faq } from './features/faq/pages/Faq';
import { CategoryPetsPage } from './features/pets/pages/CategoryPetsPage';
import { Home } from './features/home/pages/Home';
import { AuthCallback } from './features/auth/pages/AuthCallback';
import { Login } from './features/auth/pages/Login';
import { ManagedPets } from './features/pets/pages/ManagedPets';
import { NotFound } from './shared/pages/NotFound';
import { Organizations } from './features/organizations/pages/Organizations';
import { OwnerDetails } from './features/organizations/pages/OwnerDetails';
import { PetDetails } from './features/pets/pages/PetDetails';
import { Profile } from './features/account/pages/Profile';
import { PrivacyPolicy } from './features/legal/pages/PrivacyPolicy';
import { Register } from './features/auth/pages/Register';
import { ResetPassword } from './features/auth/pages/ResetPassword';
import { SettingsPage } from './features/settings/pages/SettingsPage';
import { TermsOfUse } from './features/legal/pages/TermsOfUse';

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

        {/* Painel administrativo: exige sessão + papel de administrador. */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/ongs" element={<AdminOngsPage />} />
            <Route path="/admin/pets" element={<AdminPetsPage />} />
            <Route path="/admin/usuarios" element={<AdminUsersPage />} />
            <Route path="/admin/catalogo" element={<AdminCatalogPage />} />
          </Route>
        </Route>

        {/* Qualquer outro endereço */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
