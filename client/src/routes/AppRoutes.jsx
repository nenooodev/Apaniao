import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home.jsx';
import ShoppingListPage from '../pages/ShoppingList.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/lista-compra" element={<ShoppingListPage />} />
    </Routes>
  );
}
