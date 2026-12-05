from datetime import datetime
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.database import Base


class Usuario(Base):
    __tablename__ = "usuario"
    __table_args__ = (
        CheckConstraint("papel IN ('cliente', 'admin')", name="ck_usuario_papel"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    senha_hash = Column(String(255), nullable=False)
    papel = Column(String(20), nullable=False, default="cliente")
    criado_em = Column(DateTime, nullable=False, default=datetime.utcnow)

    pedidos = relationship("Pedido", back_populates="usuario")


class Categoria(Base):
    __tablename__ = "categoria"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), unique=True, nullable=False)
    ativo = Column(Boolean, nullable=False, default=True)

    produtos = relationship("Produto", back_populates="categoria")


class Produto(Base):
    __tablename__ = "produto"
    __table_args__ = (
        CheckConstraint("preco > 0", name="ck_produto_preco_positivo"),
        CheckConstraint("estoque >= 0", name="ck_produto_estoque_nao_negativo"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(150), nullable=False, index=True)
    descricao = Column(Text, nullable=True)
    preco = Column(Numeric(10, 2), nullable=False)
    estoque = Column(Integer, nullable=False, default=0)
    imagem_url = Column(String(255), nullable=True)
    ativo = Column(Boolean, nullable=False, default=True)
    categoria_id = Column(
        Integer,
        ForeignKey("categoria.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    criado_em = Column(DateTime, nullable=False, default=datetime.utcnow)

    categoria = relationship("Categoria", back_populates="produtos")
    itens_pedido = relationship("ItemPedido", back_populates="produto")


class Pedido(Base):
    __tablename__ = "pedido"
    __table_args__ = (
        CheckConstraint(
            "valor_total >= 0", name="ck_pedido_valor_total_nao_negativo"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(
        Integer,
        ForeignKey("usuario.id", ondelete="RESTRICT"),
        nullable=False,
    )
    status = Column(String(30), nullable=False, default="aguardando_pagamento")
    valor_total = Column(Numeric(10, 2), nullable=False)
    criado_em = Column(DateTime, nullable=False, default=datetime.utcnow)

    usuario = relationship("Usuario", back_populates="pedidos")
    itens = relationship(
        "ItemPedido", back_populates="pedido", cascade="all, delete-orphan"
    )


class ItemPedido(Base):
    __tablename__ = "item_pedido"
    __table_args__ = (
        CheckConstraint("quantidade > 0", name="ck_item_pedido_quantidade_positiva"),
        CheckConstraint("preco_unitario > 0", name="ck_item_pedido_preco_positivo"),
    )

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(
        Integer,
        ForeignKey("pedido.id", ondelete="CASCADE"),
        nullable=False,
    )
    produto_id = Column(
        Integer,
        ForeignKey("produto.id", ondelete="RESTRICT"),
        nullable=False,
    )
    quantidade = Column(Integer, nullable=False)
    preco_unitario = Column(Numeric(10, 2), nullable=False)

    pedido = relationship("Pedido", back_populates="itens")
    produto = relationship("Produto", back_populates="itens_pedido")