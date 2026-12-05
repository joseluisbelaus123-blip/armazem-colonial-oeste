import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { AuthProvider, CartProvider, useAuth } from "./contexts";
import Admin from "./pages/Admin";
import Auth from "./pages/Auth";
import Carrinho from "./pages/Carrinho";
import Catalogo from "./pages/Catalogo";
import MeusPedidos from "./pages/MeusPedidos";
import ProdutoDetalhe from "./pages/ProdutoDetalhe";

function RotaAutenticada({ children }) {
  const { estaLogado } = useAuth();
  return estaLogado ? children : <Navigate to="/auth" replace />;
}

function RotaAdmin({ children }) {
  const { estaLogado, isAdmin } = useAuth();
  if (!estaLogado) return <Navigate to="/auth" replace />;
  return isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <main className="container">
            <Routes>
              <Route path="/" element={<Catalogo />} />
              <Route path="/produtos/:id" element={<ProdutoDetalhe />} />
              <Route path="/carrinho" element={<Carrinho />} />
              <Route path="/auth" element={<Auth />} />
              <Route
                path="/meus-pedidos"
                element={
                  <RotaAutenticada>
                    <MeusPedidos />
                  </RotaAutenticada>
                }
              />
              <Route
                path="/admin"
                element={
                  <RotaAdmin>
                    <Admin />
                  </RotaAdmin>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
