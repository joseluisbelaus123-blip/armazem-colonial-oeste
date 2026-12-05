from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


# --- AUTH / USUÁRIO ---
class UsuarioCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    senha: str = Field(..., min_length=4)


class UsuarioLogin(BaseModel):
    email: EmailStr
    senha: str


class UsuarioOut(BaseModel):
    id: int
    nome: str
    email: str
    papel: str
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


# --- CATEGORIA ---
class CategoriaCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100)


class CategoriaUpdate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100)
    ativo: bool = True


class CategoriaOut(BaseModel):
    id: int
    nome: str
    ativo: bool

    model_config = ConfigDict(from_attributes=True)


# --- PRODUTO ---
class ProdutoCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=150)
    descricao: Optional[str] = None
    preco: Decimal = Field(..., gt=0)
    estoque: int = Field(..., ge=0)
    imagem_url: Optional[str] = None
    categoria_id: int
    ativo: bool = True


class ProdutoUpdate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=150)
    descricao: Optional[str] = None
    preco: Decimal = Field(..., gt=0)
    estoque: int = Field(..., ge=0)
    imagem_url: Optional[str] = None
    categoria_id: int
    ativo: bool = True


class ProdutoOut(BaseModel):
    id: int
    nome: str
    descricao: Optional[str]
    preco: Decimal
    estoque: int
    imagem_url: Optional[str]
    ativo: bool
    categoria_id: int
    criado_em: datetime

    model_config = ConfigDict(from_attributes=True)


class ProdutosPaginadosOut(BaseModel):
    items: list[ProdutoOut]
    total: int
    pagina: int
    tamanho_pagina: int
    total_paginas: int


# --- PEDIDO ---
class ItemPedidoCreate(BaseModel):
    produto_id: int
    quantidade: int = Field(..., gt=0)


class PedidoCreate(BaseModel):
    itens: list[ItemPedidoCreate] = Field(..., min_length=1)


class ItemPedidoOut(BaseModel):
    id: int
    produto_id: int
    produto_nome: str
    quantidade: int
    preco_unitario: Decimal


class PedidoOut(BaseModel):
    id: int
    usuario_id: int
    status: str
    valor_total: Decimal
    criado_em: datetime
    itens: list[ItemPedidoOut]


class PedidoStatusUpdate(BaseModel):
    status: str