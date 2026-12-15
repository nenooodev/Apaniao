import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home.jsx';
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import ShoppingListPage from '../pages/ShoppingList.jsx';
import Status from '../pages/Status.jsx';
import PerfilPage from '../pages/Perfil.jsx';
import Admin from '../pages/Admin.jsx';
import AdminRoute from './AdminRoute.jsx';
import GuestRoute from './GuestRoute.jsx';
import PrivateRoute from './PrivateRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/registro"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route
        path="/lista-compra"
        element={
          <PrivateRoute>
            <ShoppingListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <PrivateRoute>
            <PerfilPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Admin />
          </AdminRoute>
        }
      />
      <Route path="/estado" element={<Status />} />
    </Routes>
  );
}
