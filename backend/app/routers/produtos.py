import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.auth import get_current_admin
from app.database import get_db
from app.models import Categoria, Produto, Usuario
from app.schemas import (
    ProdutoCreate,
    ProdutoOut,
    ProdutosPaginadosOut,
    ProdutoUpdate,
)

router = APIRouter(prefix="/produtos", tags=["Produtos"])


@router.get("", response_model=ProdutosPaginadosOut)
def listar_produtos(
    busca: Optional[str] = None,
    categoria: Optional[int] = None,
    pagina: int = Query(1, ge=1),
    tamanho_pagina: int = Query(9, ge=1, le=50),
    incluir_inativos: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(Produto)
    if not incluir_inativos:
        query = query.filter(Produto.ativo.is_(True))
    if busca:
        query = query.filter(Produto.nome.ilike(f"%{busca}%"))
    if categoria:
        query = query.filter(Produto.categoria_id == categoria)

    total = query.count()
    total_paginas = max(1, math.ceil(total / tamanho_pagina))
    items = (
        query.order_by(Produto.id.desc())
        .offset((pagina - 1) * tamanho_pagina)
        .limit(tamanho_pagina)
        .all()
    )

    return ProdutosPaginadosOut(
        items=items,
        total=total,
        pagina=pagina,
        tamanho_pagina=tamanho_pagina,
        total_paginas=total_paginas,
    )


@router.get("/{produto_id}", response_model=ProdutoOut)
def detalhe_produto(produto_id: int, db: Session = Depends(get_db)):
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    if not produto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produto não encontrado.",
        )
    return produto


@router.post("", response_model=ProdutoOut, status_code=status.HTTP_201_CREATED)
def criar_produto(
    dados: ProdutoCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_admin),
):
    categoria = (
        db.query(Categoria).filter(Categoria.id == dados.categoria_id).first()
    )
    if not categoria:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoria não encontrada.",
        )

    produto = Produto(**dados.model_dump())
    db.add(produto)
    db.commit()
    db.refresh(produto)
    return produto


@router.put("/{produto_id}", response_model=ProdutoOut)
def atualizar_produto(
    produto_id: int,
    dados: ProdutoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_admin),
):
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    if not produto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produto não encontrado.",
        )

    categoria = (
        db.query(Categoria).filter(Categoria.id == dados.categoria_id).first()
    )
    if not categoria:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoria não encontrada.",
        )

    for campo, valor in dados.model_dump().items():
        setattr(produto, campo, valor)

    db.commit()
    db.refresh(produto)
    return produto


@router.delete("/{produto_id}", status_code=status.HTTP_204_NO_CONTENT)
def desativar_produto(
    produto_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_admin),
):
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    if not produto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produto não encontrado.",
        )

    produto.ativo = False
    db.commit()