from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.models import Pedido, Usuario
from app.schemas import (
    ItemPedidoOut,
    PedidoCreate,
    PedidoOut,
    PedidoStatusUpdate,
)
from app.services.pedido_service import atualizar_status_pedido, criar_pedido

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])


def _serializar_pedido(pedido: Pedido) -> PedidoOut:
    return PedidoOut(
        id=pedido.id,
        usuario_id=pedido.usuario_id,
        status=pedido.status,
        valor_total=pedido.valor_total,
        criado_em=pedido.criado_em,
        itens=[
            ItemPedidoOut(
                id=item.id,
                produto_id=item.produto_id,
                produto_nome=item.produto.nome,
                quantidade=item.quantidade,
                preco_unitario=item.preco_unitario,
            )
            for item in pedido.itens
        ],
    )


@router.post("", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def fechar_pedido(
    dados: PedidoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    pedido = criar_pedido(db, usuario, dados)
    return _serializar_pedido(pedido)


@router.get("/meus", response_model=list[PedidoOut])
def meus_pedidos(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    pedidos = (
        db.query(Pedido)
        .filter(Pedido.usuario_id == usuario.id)
        .order_by(Pedido.criado_em.desc())
        .all()
    )
    return [_serializar_pedido(p) for p in pedidos]


@router.get("", response_model=list[PedidoOut])
def listar_todos_pedidos(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_admin),
):
    pedidos = db.query(Pedido).order_by(Pedido.criado_em.desc()).all()
    return [_serializar_pedido(p) for p in pedidos]


@router.patch("/{pedido_id}/status", response_model=PedidoOut)
def alterar_status(
    pedido_id: int,
    dados: PedidoStatusUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_admin),
):
    pedido = atualizar_status_pedido(db, pedido_id, dados.status)
    return _serializar_pedido(pedido)