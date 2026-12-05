import React, { useEffect, useState } from "react";
import { apiRequest } from "../api";
import CardProduto from "../components/CardProduto";
import Paginacao from "../components/Paginacao";
import { useCart } from "../contexts";

export default function Catalogo() {
  const { adicionar } = useCart();
  const [categorias, setCategorias] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    apiRequest("/categorias")
      .then(setCategorias)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");

    const params = new URLSearchParams({ pagina: String(pagina) });
    if (busca.trim()) params.set("busca", busca.trim());
    if (categoriaId) params.set("categoria", categoriaId);

    apiRequest(`/produtos?${params.toString()}`)
      .then((dados) => {
        if (!ativo) return;
        setProdutos(dados.items);
        setTotalPaginas(dados.total_paginas);
      })
      .catch((e) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [busca, categoriaId, pagina]);

  function handleAdicionar(produto) {
    const res = adicionar(produto, 1);
    if (!res.ok) {
      setErro(res.erro);
      setAviso("");
    } else {
      setErro("");
      setAviso(`"${produto.nome}" adicionado ao carrinho.`);
    }
  }

  return (
    <section>
      <h1>Catálogo de Produtos Coloniais</h1>

      <div className="filtros">
        <label htmlFor="busca-produto" style={{ position: "absolute", left: "-9999px" }}>
          Buscar produto por nome
        </label>
        <input
          id="busca-produto"
          type="search"
          placeholder="Buscar por nome (ex.: Queijo, Salame)..."
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(1);
          }}
        />

        <label htmlFor="filtro-categoria" style={{ position: "absolute", left: "-9999px" }}>
          Filtrar por categoria
        </label>
        <select
          id="filtro-categoria"
          value={categoriaId}
          onChange={(e) => {
            setCategoriaId(e.target.value);
            setPagina(1);
          }}
        >
          <option value="">Todas as categorias</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nome}
            </option>
          ))}
        </select>
      </div>

      {erro && <div className="alerta alerta-erro">{erro}</div>}
      {aviso && <div className="alerta alerta-sucesso">{aviso}</div>}

      {carregando ? (
        <p>Carregando produtos...</p>
      ) : produtos.length === 0 ? (
        <div className="alerta alerta-info">
          Nenhum produto encontrado com esses filtros.
        </div>
      ) : (
        <>
          <div className="grid-produtos">
            {produtos.map((produto) => (
              <CardProduto
                key={produto.id}
                produto={produto}
                onAdicionar={handleAdicionar}
              />
            ))}
          </div>
          <Paginacao
            pagina={pagina}
            totalPaginas={totalPaginas}
            onMudarPagina={setPagina}
          />
        </>
      )}
    </section>
  );
}
