import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes.jsx';
import { useAuthStore } from './store/authStore.js';

export default function App() {
  const restaurarSesion = useAuthStore((state) => state.restaurarSesion);

  useEffect(() => {
    restaurarSesion();
  }, [restaurarSesion]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
