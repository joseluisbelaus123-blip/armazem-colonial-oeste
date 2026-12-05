import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "./api";

const AuthContext = createContext(null);
const CartContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem("usuario");
    return salvo ? JSON.parse(salvo) : null;
  });

  async function entrar(email, senha) {
    const dados = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });
    localStorage.setItem("token", dados.access_token);
    localStorage.setItem("usuario", JSON.stringify(dados.usuario));
    setToken(dados.access_token);
    setUsuario(dados.usuario);
    return dados.usuario;
  }

  async function registrar(nome, email, senha) {
    await apiRequest("/auth/registro", {
      method: "POST",
      body: JSON.stringify({ nome, email, senha }),
    });
    return entrar(email, senha);
  }

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        estaLogado: Boolean(token && usuario),
        isAdmin: usuario?.papel === "admin",
        entrar,
        registrar,
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function CartProvider({ children }) {
  const [itens, setItens] = useState(() => {
    const salvo = localStorage.getItem("carrinho");
    return salvo ? JSON.parse(salvo) : [];
  });

  useEffect(() => {
    localStorage.setItem("carrinho", JSON.stringify(itens));
  }, [itens]);

  function adicionar(produto, quantidade = 1) {
    if (produto.estoque <= 0) {
      return { ok: false, erro: "Produto esgotado." };
    }
    const existente = itens.find((i) => i.id === produto.id);
    const novaQtd = (existente ? existente.quantidade : 0) + quantidade;
    if (novaQtd > produto.estoque) {
      return {
        ok: false,
        erro: `Estoque máximo disponível: ${produto.estoque} unidade(s).`,
      };
    }

    setItens((prev) => {
      if (existente) {
        return prev.map((i) =>
          i.id === produto.id
            ? { ...i, quantidade: novaQtd, estoque: produto.estoque, preco: Number(produto.preco) }
            : i
        );
      }
      return [
        ...prev,
        {
          id: produto.id,
          nome: produto.nome,
          preco: Number(produto.preco),
          estoque: produto.estoque,
          imagem_url: produto.imagem_url,
          quantidade,
        },
      ];
    });
    return { ok: true };
  }

  function alterarQuantidade(produtoId, novaQtd) {
    if (novaQtd <= 0) {
      remover(produtoId);
      return { ok: true };
    }
    const item = itens.find((i) => i.id === produtoId);
    if (!item) return { ok: false };
    if (novaQtd > item.estoque) {
      return {
        ok: false,
        erro: `Limite de estoque atingido (${item.estoque}).`,
      };
    }
    setItens((prev) =>
      prev.map((i) => (i.id === produtoId ? { ...i, quantidade: novaQtd } : i))
    );
    return { ok: true };
  }

  function remover(produtoId) {
    setItens((prev) => prev.filter((i) => i.id !== produtoId));
  }

  function limpar() {
    setItens([]);
  }

  const totalItens = itens.reduce((acc, i) => acc + i.quantidade, 0);
  const valorTotal = itens.reduce((acc, i) => acc + i.preco * i.quantidade, 0);

  return (
    <CartContext.Provider
      value={{
        itens,
        totalItens,
        valorTotal,
        adicionar,
        alterarQuantidade,
        remover,
        limpar,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useCart() {
  return useContext(CartContext);
}
