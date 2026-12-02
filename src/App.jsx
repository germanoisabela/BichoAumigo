import { Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { ScrollManager } from './components/common/ScrollManager';
import { CreatePet } from './pages/CreatePet';
import { Favorites } from './pages/Favorites';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { ManagedPets } from './pages/ManagedPets';
import { NotFound } from './pages/NotFound';
import { Organizations } from './pages/Organizations';
import { OwnerDetails } from './pages/OwnerDetails';
import { PetDetails } from './pages/PetDetails';
import { Profile } from './pages/Profile';
import { Register } from './pages/Register';
import { ResetPassword } from './pages/ResetPassword';

// Mapa de rotas do site (endereço → página).
function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        {/* Páginas públicas, sem o cabeçalho do site */}
        <Route path="/entrar" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/redefinir-senha" element={<ResetPassword />} />

        {/* Páginas que exigem estar logado. Para tornar alguma pública, mova a <Route> para fora deste grupo. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="animais/:id" element={<PetDetails />} />
            <Route path="ongs" element={<Organizations />} />
            <Route path="responsavel/:id" element={<OwnerDetails />} />
            <Route path="cadastrar-animal" element={<CreatePet />} />
            <Route path="meus-animais" element={<ManagedPets />} />
            <Route path="favoritos" element={<Favorites />} />
            <Route path="perfil" element={<Profile />} />
          </Route>
        </Route>

        {/* Qualquer outro endereço */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
