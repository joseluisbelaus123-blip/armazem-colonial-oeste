import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, categorias, pedidos, produtos

app = FastAPI(
    title="Armazém Colonial do Oeste API",
    version="1.0.0",
)

raw_origins = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
origins = [o.strip().rstrip("/") for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(categorias.router)
app.include_router(produtos.router)
app.include_router(pedidos.router)


@app.get("/health", tags=["Sistema"])
def health_check():
    return {"status": "ok", "mensagem": "API do Armazém Colonial rodando!"}