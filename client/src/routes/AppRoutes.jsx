import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home.jsx';
import ShoppingListPage from '../pages/ShoppingList.jsx';
import Status from '../pages/Status.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/lista-compra" element={<ShoppingListPage />} />
      <Route path="/estado" element={<Status />} />
    </Routes>
  );
}
