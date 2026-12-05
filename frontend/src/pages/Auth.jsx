import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts";

export default function Auth() {
  const { entrar, registrar } = useAuth();
  const navigate = useNavigate();
  const [aba, setAba] = useState("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (aba === "cadastro" && nome.trim().length < 2) {
      setErro("Informe um nome com pelo menos 2 caracteres.");
      return;
    }
    if (senha.length < 4) {
      setErro("A senha precisa ter pelo menos 4 caracteres.");
      return;
    }

    setCarregando(true);
    try {
      if (aba === "login") {
        await entrar(email, senha);
      } else {
        await registrar(nome.trim(), email, senha);
      }
      navigate("/");
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section style={{ maxWidth: "440px", margin: "0 auto" }}>
      <h1>{aba === "login" ? "Entrar na Conta" : "Criar Conta"}</h1>

      <div className="tabs">
        <button
          type="button"
          className={`btn btn-sm ${aba === "login" ? "" : "btn-outline"}`}
          onClick={() => {
            setAba("login");
            setErro("");
          }}
        >
          Entrar
        </button>
        <button
          type="button"
          className={`btn btn-sm ${aba === "cadastro" ? "" : "btn-outline"}`}
          onClick={() => {
            setAba("cadastro");
            setErro("");
          }}
        >
          Criar conta
        </button>
      </div>

      {erro && <div className="alerta alerta-erro">{erro}</div>}

      <form className="card" onSubmit={handleSubmit}>
        {aba === "cadastro" && (
          <div className="form-group">
            <label htmlFor="auth-nome">Nome completo</label>
            <input
              id="auth-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-email">E-mail</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="auth-senha">Senha</label>
          <input
            id="auth-senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            minLength={4}
          />
        </div>

        <button type="submit" className="btn" disabled={carregando}>
          {carregando
            ? "Aguarde..."
            : aba === "login"
            ? "Entrar"
            : "Cadastrar e entrar"}
        </button>
      </form>
    </section>
  );
}
