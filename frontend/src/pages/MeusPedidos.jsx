import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest, formatarPreco } from "../api";

export default function MeusPedidos() {
  const location = useLocation();
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setCarregando(true);
    apiRequest("/pedidos/meus")
      .then(setPedidos)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <section>
      <h1>Meus Pedidos</h1>

      {location.state?.mensagem && (
        <div className="alerta alerta-sucesso">{location.state.mensagem}</div>
      )}
      {erro && <div className="alerta alerta-erro">{erro}</div>}

      {carregando ? (
        <p>Carregando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <div className="alerta alerta-info">
          Você ainda não fez nenhum pedido.
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {pedidos.map((pedido) => (
            <article key={pedido.id} className="card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  marginBottom: "0.75rem",
                }}
              >
                <strong>Pedido #{pedido.id}</strong>
                <span className="badge">{pedido.status.replace("_", " ")}</span>
                <span>
                  {new Date(pedido.criado_em).toLocaleString("pt-BR")}
                </span>
              </div>

              <ul style={{ paddingLeft: "1.2rem", marginBottom: "0.75rem" }}>
                {pedido.itens.map((item) => (
                  <li key={item.id}>
                    {item.quantidade}x {item.produto_nome} —{" "}
                    {formatarPreco(item.preco_unitario)} cada
                  </li>
                ))}
              </ul>

              <p className="preco">
                Total: {formatarPreco(pedido.valor_total)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
