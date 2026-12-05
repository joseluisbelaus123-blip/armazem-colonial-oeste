- **Site Online:** https://armazem-colonial-oeste.onrender.com
- **Documentação da API (Swagger):** https://armazem-api.onrender.com/docs
# Armazém Colonial do Oeste


O sistema consiste em uma loja virtual de produtos coloniais do Oeste Catarinense (queijos, embutidos e doces/geleias), permitindo que visitantes naveguem pelo catálogo, clientes gerenciem carrinho e realizem pedidos, e administradores gerenciem produtos, categorias e status de pedidos.

## Integrantes do Grupo
- Ana carolina dessbesell 
- Jose luis belaus 

---

## Stack Tecnológica
- **Banco de Dados:** PostgreSQL 16 + Alembic (migrations)
- **Back-end:** Python 3.12 + FastAPI + SQLAlchemy + Pydantic + JWT (`python-jose` / `passlib[bcrypt]`)
- **Front-end:** React 18 (Vite) + React Router + Context API
- **Infraestrutura:** Docker e Docker Compose

---

## Como Executar o Projeto do Zero

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução.
- Git instalado.

### Passo a passo
1. **Clone o repositório e acesse a pasta:**
   ```bash
   git clone [https://github.com/joseluisbelaus123-blip/armazem-colonial-oeste.git](https://github.com/joseluisbelaus123-blip/armazem-colonial-oeste.git)
   cd armazem-colonial-oeste