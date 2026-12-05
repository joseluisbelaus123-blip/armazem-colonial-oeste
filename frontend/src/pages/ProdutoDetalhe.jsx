import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest, formatarPreco } from "../api";
import { useCart } from "../contexts";

export default function ProdutoDetalhe() {
  const { id } = useParams();
  const { adicionar } = useCart();
  const [produto, setProduto] = useState(null);
  const [quantidade, setQuantidade] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    setCarregando(true);
    setErro("");
    apiRequest(`/produtos/${id}`)
      .then(setProduto)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [id]);

  function handleAdicionar(e) {
    e.preventDefault();
    const res = adicionar(produto, Number(quantidade));
    if (!res.ok) {
      setErro(res.erro);
      setAviso("");
    } else {
      setErro("");
      setAviso("Produto adicionado ao carrinho!");
    }
  }

  if (carregando) return <p>Carregando produto...</p>;
  if (erro && !produto) return <div className="alerta alerta-erro">{erro}</div>;
  if (!produto) return null;

  const esgotado = produto.estoque <= 0;

  return (
    <section>
      <p style={{ marginBottom: "1rem" }}>
        <Link to="/" className="btn btn-outline btn-sm">
          ← Voltar ao catálogo
        </Link>
      </p>

      {erro && <div className="alerta alerta-erro">{erro}</div>}
      {aviso && <div className="alerta alerta-sucesso">{aviso}</div>}

      <div className="card detalhe-grid">
        <img
          src={
            produto.imagem_url ||
            "https://placehold.co/500x350?text=Produto+Colonial"
          }
          alt={produto.nome}
          className="detalhe-img"
        />

        <div>
          <h1>{produto.nome}</h1>
          <p className="preco" style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>
            {formatarPreco(produto.preco)}
          </p>
          <p style={{ marginBottom: "1rem" }}>
            {produto.descricao || "Produto colonial artesanal do Oeste Catarinense."}
          </p>

          {esgotado ? (
            <div className="alerta alerta-erro">
              Produto esgotado no momento.
            </div>
          ) : (
            <form onSubmit={handleAdicionar}>
              <p style={{ marginBottom: "0.75rem" }}>
                <strong>Disponível em estoque:</strong> {produto.estoque} unidade(s)
              </p>
              <div className="form-group" style={{ maxWidth: "140px" }}>
                <label htmlFor="qtd-produto">Quantidade</label>
                <input
                  id="qtd-produto"
                  type="number"
                  min={1}
                  max={produto.estoque}
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn">
                Adicionar ao carrinho
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
