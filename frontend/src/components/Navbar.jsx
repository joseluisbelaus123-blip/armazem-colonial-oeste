import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, useCart } from "../contexts";

export default function Navbar() {
  const { usuario, estaLogado, isAdmin, sair } = useAuth();
  const { totalItens } = useCart();
  const navigate = useNavigate();

  function handleSair() {
    sair();
    navigate("/");
  }

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Navegação principal">
        <Link to="/" className="brand">
          Armazém Colonial do Oeste
        </Link>

        <div className="nav-links">
          <Link to="/">Catálogo</Link>
          <Link to="/carrinho">Carrinho ({totalItens})</Link>

          {estaLogado && <Link to="/meus-pedidos">Meus Pedidos</Link>}
          {isAdmin && <Link to="/admin">Admin</Link>}

          {estaLogado ? (
            <>
              <span>Olá, {usuario.nome.split(" ")[0]}</span>
              <button
                type="button"
                className="btn btn-sm btn-sec"
                onClick={handleSair}
              >
                Sair
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-sm btn-sec">
              Entrar
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
