import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export default function PrivateRoute({ children }) {
  const user = useAuthStore((state) => state.user);
  const iniciando = useAuthStore((state) => state.iniciando);

  if (iniciando) {
    return <p role="status">Comprobando tu sesión…</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
