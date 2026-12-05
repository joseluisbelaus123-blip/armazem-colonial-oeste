const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function formatarPreco(valor) {
  return `R$ ${Number(valor || 0).toFixed(2).replace(".", ",")}`;
}

export async function apiRequest(caminho, opcoes = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...(opcoes.headers || {}) };

  if (opcoes.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers,
  });

  if (resposta.status === 204) {
    return null;
  }

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    let mensagem = "Erro na comunicação com o servidor.";
    if (dados?.detail) {
      if (Array.isArray(dados.detail)) {
        mensagem = dados.detail
          .map((e) => `${e.loc?.slice(-1)[0] || "campo"}: ${e.msg}`)
          .join(" | ");
      } else {
        mensagem = String(dados.detail);
      }
    }
    const erro = new Error(mensagem);
    erro.status = resposta.status;
    throw erro;
  }

  return dados;
}
