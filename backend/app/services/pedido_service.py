from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models import ItemPedido, Pedido, Produto, Usuario
from app.schemas import PedidoCreate

STATUS_VALIDOS = {
    "aguardando_pagamento",
    "pago",
    "enviado",
    "entregue",
    "cancelado",
}


def criar_pedido(db: Session, usuario: Usuario, dados: PedidoCreate) -> Pedido:
    quantidades_por_produto: dict[int, int] = {}
    for item in dados.itens:
        quantidades_por_produto[item.produto_id] = (
            quantidades_por_produto.get(item.produto_id, 0) + item.quantidade
        )

    produtos_ids = list(quantidades_por_produto.keys())
    produtos = (
        db.query(Produto)
        .filter(Produto.id.in_(produtos_ids))
        .with_for_update()
        .all()
    )
    produtos_map = {p.id: p for p in produtos}

    valor_total = Decimal("0.00")
    itens_para_salvar = []

    for produto_id, qtd in quantidades_por_produto.items():
        produto = produtos_map.get(produto_id)
        if not produto or not produto.ativo:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Produto ID {produto_id} não encontrado ou inativo.",
            )
        if produto.estoque < qtd:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Estoque insuficiente para '{produto.nome}'. Disponível: {produto.estoque}.",
            )

        valor_total += produto.preco * qtd
        itens_para_salvar.append((produto, qtd))

    pedido = Pedido(
        usuario_id=usuario.id,
        status="aguardando_pagamento",
        valor_total=valor_total,
    )
    db.add(pedido)
    db.flush()

    for produto, qtd in itens_para_salvar:
        db.add(
            ItemPedido(
                pedido_id=pedido.id,
                produto_id=produto.id,
                quantidade=qtd,
                preco_unitario=produto.preco,
            )
        )
        produto.estoque -= qtd

    db.commit()
    db.refresh(pedido)
    return pedido


def atualizar_status_pedido(db: Session, pedido_id: int, novo_status: str) -> Pedido:
    if novo_status not in STATUS_VALIDOS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Status inválido. Use: {', '.join(sorted(STATUS_VALIDOS))}.",
        )

    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pedido não encontrado.",
        )

    if novo_status == "cancelado" and pedido.status != "cancelado":
        for item in pedido.itens:
            item.produto.estoque += item.quantidade

    pedido.status = novo_status
    db.commit()
    db.refresh(pedido)
    return pedido