import React from "react";
import { Link } from "react-router-dom";
import { formatarPreco } from "../api";

export default function CardProduto({ produto, onAdicionar }) {
  const esgotado = produto.estoque <= 0;

  return (
    <article className="card produto-card">
      <div>
        <Link to={`/produtos/${produto.id}`}>
          <img
            src={
              produto.imagem_url ||
              "https://placehold.co/400x300?text=Produto+Colonial"
            }
            alt={produto.nome}
            className="produto-img"
          />
        </Link>
        <h2 style={{ marginTop: "0.6rem", fontSize: "1.05rem" }}>
          <Link to={`/produtos/${produto.id}`}>{produto.nome}</Link>
        </h2>
        <p className="preco">{formatarPreco(produto.preco)}</p>
        {esgotado ? (
          <span className="badge badge-esgotado">Esgotado</span>
        ) : (
          <span className="badge">Estoque: {produto.estoque}</span>
        )}
      </div>

      <div className="acoes" style={{ marginTop: "0.5rem" }}>
        <Link to={`/produtos/${produto.id}`} className="btn btn-outline btn-sm">
          Detalhes
        </Link>
        <button
          type="button"
          className="btn btn-sm"
          disabled={esgotado}
          onClick={() => onAdicionar(produto)}
        >
          {esgotado ? "Esgotado" : "+ Carrinho"}
        </button>
      </div>
    </article>
  );
}
