import React, { useEffect, useState } from "react";
import { apiRequest, formatarPreco } from "../api";

const STATUS_OPCOES = [
  "aguardando_pagamento",
  "pago",
  "enviado",
  "entregue",
  "cancelado",
];

const PRODUTO_VAZIO = {
  id: null,
  nome: "",
  descricao: "",
  preco: "",
  estoque: "0",
  imagem_url: "",
  categoria_id: "",
  ativo: true,
};

export default function Admin() {
  const [aba, setAba] = useState("produtos");
  const [categorias, setCategorias] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  // Form Categoria
  const [catEditId, setCatEditId] = useState(null);
  const [catNome, setCatNome] = useState("");

  // Form Produto
  const [formProd, setFormProd] = useState(PRODUTO_VAZIO);

  async function carregarTudo() {
    setCarregando(true);
    setErro("");
    try {
      const [cats, prods, peds] = await Promise.all([
        apiRequest("/categorias"),
        apiRequest("/produtos?incluir_inativos=true&tamanho_pagina=50"),
        apiRequest("/pedidos"),
      ]);
      setCategorias(cats);
      setProdutos(prods.items);
      setPedidos(peds);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarTudo();
  }, []);

  // --- CATEGORIAS ---
  async function salvarCategoria(e) {
    e.preventDefault();
    setErro("");
    setAviso("");
    try {
      if (catEditId) {
        await apiRequest(`/categorias/${catEditId}`, {
          method: "PUT",
          body: JSON.stringify({ nome: catNome.trim(), ativo: true }),
        });
        setAviso("Categoria atualizada.");
      } else {
        await apiRequest("/categorias", {
          method: "POST",
          body: JSON.stringify({ nome: catNome.trim() }),
        });
        setAviso("Categoria criada.");
      }
      setCatEditId(null);
      setCatNome("");
      await carregarTudo();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function desativarCategoria(id) {
    setErro("");
    setAviso("");
    try {
      await apiRequest(`/categorias/${id}`, { method: "DELETE" });
      setAviso("Categoria desativada.");
      await carregarTudo();
    } catch (err) {
      setErro(err.message);
    }
  }

  // --- PRODUTOS ---
  async function salvarProduto(e) {
    e.preventDefault();
    setErro("");
    setAviso("");

    if (Number(formProd.preco) <= 0) {
      setErro("O preço deve ser maior que zero.");
      return;
    }
    if (Number(formProd.estoque) < 0) {
      setErro("O estoque não pode ser negativo.");
      return;
    }

    const payload = {
      nome: formProd.nome.trim(),
      descricao: formProd.descricao.trim() || null,
      preco: Number(formProd.preco),
      estoque: Number(formProd.estoque),
      imagem_url: formProd.imagem_url.trim() || null,
      categoria_id: Number(formProd.categoria_id),
      ativo: formProd.ativo,
    };

    try {
      if (formProd.id) {
        await apiRequest(`/produtos/${formProd.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setAviso("Produto atualizado.");
      } else {
        await apiRequest("/produtos", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setAviso("Produto criado.");
      }
      setFormProd(PRODUTO_VAZIO);
      await carregarTudo();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function desativarProduto(id) {
    setErro("");
    setAviso("");
    try {
      await apiRequest(`/produtos/${id}`, { method: "DELETE" });
      setAviso("Produto desativado.");
      await carregarTudo();
    } catch (err) {
      setErro(err.message);
    }
  }

  // --- PEDIDOS ---
  async function mudarStatus(pedidoId, novoStatus) {
    setErro("");
    setAviso("");
    try {
      await apiRequest(`/pedidos/${pedidoId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: novoStatus }),
      });
      setAviso(`Status do pedido #${pedidoId} atualizado para "${novoStatus}".`);
      await carregarTudo();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <section>
      <h1>Área Administrativa</h1>

      <div className="tabs">
        <button
          type="button"
          className={`btn btn-sm ${aba === "produtos" ? "" : "btn-outline"}`}
          onClick={() => setAba("produtos")}
        >
          Produtos ({produtos.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${aba === "categorias" ? "" : "btn-outline"}`}
          onClick={() => setAba("categorias")}
        >
          Categorias ({categorias.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${aba === "pedidos" ? "" : "btn-outline"}`}
          onClick={() => setAba("pedidos")}
        >
          Pedidos ({pedidos.length})
        </button>
      </div>

      {erro && <div className="alerta alerta-erro">{erro}</div>}
      {aviso && <div className="alerta alerta-sucesso">{aviso}</div>}

      {carregando ? (
        <p>Carregando dados...</p>
      ) : aba === "categorias" ? (
        <div style={{ display: "grid", gap: "1rem" }}>
          <form className="card" onSubmit={salvarCategoria}>
            <h2>{catEditId ? "Editar Categoria" : "Nova Categoria"}</h2>
            <div className="form-group">
              <label htmlFor="cat-nome">Nome da categoria</label>
              <input
                id="cat-nome"
                type="text"
                value={catNome}
                onChange={(e) => setCatNome(e.target.value)}
                required
              />
            </div>
            <div className="acoes">
              <button type="submit" className="btn btn-sm">
                Salvar
              </button>
              {catEditId && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setCatEditId(null);
                    setCatNome("");
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.nome}</td>
                    <td className="acoes">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setCatEditId(c.id);
                          setCatNome(c.nome);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => desativarCategoria(c.id)}
                      >
                        Desativar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : aba === "produtos" ? (
        <div style={{ display: "grid", gap: "1rem" }}>
          <form className="card" onSubmit={salvarProduto}>
            <h2>{formProd.id ? "Editar Produto" : "Novo Produto"}</h2>

            <div className="form-group">
              <label htmlFor="prod-nome">Nome</label>
              <input
                id="prod-nome"
                type="text"
                value={formProd.nome}
                onChange={(e) => setFormProd({ ...formProd, nome: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prod-desc">Descrição</label>
              <textarea
                id="prod-desc"
                rows={2}
                value={formProd.descricao}
                onChange={(e) =>
                  setFormProd({ ...formProd, descricao: e.target.value })
                }
              />
            </div>

            <div className="filtros" style={{ marginBottom: 0 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="prod-preco">Preço (R$)</label>
                <input
                  id="prod-preco"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formProd.preco}
                  onChange={(e) =>
                    setFormProd({ ...formProd, preco: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="prod-estoque">Estoque</label>
                <input
                  id="prod-estoque"
                  type="number"
                  min="0"
                  value={formProd.estoque}
                  onChange={(e) =>
                    setFormProd({ ...formProd, estoque: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="prod-cat">Categoria</label>
                <select
                  id="prod-cat"
                  value={formProd.categoria_id}
                  onChange={(e) =>
                    setFormProd({ ...formProd, categoria_id: e.target.value })
                  }
                  required
                >
                  <option value="">Selecione...</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prod-img">URL da Imagem</label>
              <input
                id="prod-img"
                type="url"
                placeholder="https://..."
                value={formProd.imagem_url}
                onChange={(e) =>
                  setFormProd({ ...formProd, imagem_url: e.target.value })
                }
              />
            </div>

            <div className="acoes">
              <button type="submit" className="btn btn-sm">
                Salvar produto
              </button>
              {formProd.id && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setFormProd(PRODUTO_VAZIO)}
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nome}</td>
                    <td>{formatarPreco(p.preco)}</td>
                    <td>{p.estoque}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.ativo ? "badge-sucesso" : "badge-esgotado"
                        }`}
                      >
                        {p.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="acoes">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          setFormProd({
                            id: p.id,
                            nome: p.nome,
                            descricao: p.descricao || "",
                            preco: String(p.preco),
                            estoque: String(p.estoque),
                            imagem_url: p.imagem_url || "",
                            categoria_id: String(p.categoria_id),
                            ativo: p.ativo,
                          })
                        }
                      >
                        Editar
                      </button>
                      {p.ativo && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => desativarProduto(p.id)}
                        >
                          Desativar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card table-wrap">
          {pedidos.length === 0 ? (
            <p>Nenhum pedido realizado ainda.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente (ID)</th>
                  <th>Itens</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((ped) => (
                  <tr key={ped.id}>
                    <td>#{ped.id}</td>
                    <td>#{ped.usuario_id}</td>
                    <td>
                      {ped.itens
                        .map((i) => `${i.quantidade}x ${i.produto_nome}`)
                        .join(", ")}
                    </td>
                    <td>{formatarPreco(ped.valor_total)}</td>
                    <td>
                      <select
                        aria-label={`Status do pedido ${ped.id}`}
                        value={ped.status}
                        onChange={(e) => mudarStatus(ped.id, e.target.value)}
                      >
                        {STATUS_OPCOES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
