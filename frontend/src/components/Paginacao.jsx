import React from "react";

export default function Paginacao({ pagina, totalPaginas, onMudarPagina }) {
  if (totalPaginas <= 1) return null;

  return (
    <nav className="paginacao" aria-label="Paginação do catálogo">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={pagina <= 1}
        onClick={() => onMudarPagina(pagina - 1)}
      >
        Anterior
      </button>
      <span>
        Página {pagina} de {totalPaginas}
      </span>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={pagina >= totalPaginas}
        onClick={() => onMudarPagina(pagina + 1)}
      >
        Próxima
      </button>
    </nav>
  );
}
