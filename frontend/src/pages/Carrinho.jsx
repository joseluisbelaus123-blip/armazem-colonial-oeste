import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, formatarPreco } from "../api";
import { useAuth, useCart } from "../contexts";

export default function Carrinho() {
  const { itens, valorTotal, alterarQuantidade, remover, limpar } = useCart();
  const { estaLogado } = useAuth();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  function handleQtd(produtoId, novaQtd) {
    const res = alterarQuantidade(produtoId, novaQtd);
    if (!res.ok && res.erro) {
      setErro(res.erro);
    } else {
      setErro("");
    }
  }

  async function finalizarPedido() {
    if (!estaLogado) {
      navigate("/auth");
      return;
    }

    setEnviando(true);
    setErro("");
    try {
      await apiRequest("/pedidos", {
        method: "POST",
        body: JSON.stringify({
          itens: itens.map((i) => ({
            produto_id: i.id,
            quantidade: i.quantidade,
          })),
        }),
      });
      limpar();
      navigate("/meus-pedidos", {
        state: { mensagem: "Pedido realizado com sucesso!" },
      });
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>
      <h1>Meu Carrinho</h1>

      {erro && <div className="alerta alerta-erro">{erro}</div>}

      {itens.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: "1rem" }}>Seu carrinho está vazio.</p>
          <Link to="/" className="btn">
            Ver produtos
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Preço unit.</th>
                  <th>Quantidade</th>
                  <th>Subtotal</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nome}</td>
                    <td>{formatarPreco(item.preco)}</td>
                    <td>
                      <div className="acoes">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleQtd(item.id, item.quantidade - 1)}
                          aria-label={`Diminuir quantidade de ${item.nome}`}
                        >
                          -
                        </button>
                        <span>{item.quantidade}</span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleQtd(item.id, item.quantidade + 1)}
                          aria-label={`Aumentar quantidade de ${item.nome}`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>{formatarPreco(item.preco * item.quantidade)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => remover(item.id)}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: "1.25rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <p className="preco" style={{ fontSize: "1.3rem" }}>
              Total: {formatarPreco(valorTotal)}
            </p>
            <button
              type="button"
              className="btn btn-sec"
              disabled={enviando}
              onClick={finalizarPedido}
            >
              {enviando
                ? "Fechando pedido..."
                : estaLogado
                ? "Finalizar pedido"
                : "Entrar para finalizar"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
