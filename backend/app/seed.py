from decimal import Decimal
from passlib.context import CryptContext
from app.database import SessionLocal
from app.models import Categoria, Produto, Usuario

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def run_seed():
    db = SessionLocal()
    try:
        admin = db.query(Usuario).filter(Usuario.email == "admin@armazem.com").first()
        if not admin:
            admin = Usuario(
                nome="Administrador Armazém",
                email="admin@armazem.com",
                senha_hash=pwd_context.hash("admin123"),
                papel="admin",
            )
            db.add(admin)

        categorias_nomes = ["Queijos", "Embutidos", "Doces e Geleias"]
        categorias_map = {}
        for nome in categorias_nomes:
            cat = db.query(Categoria).filter(Categoria.nome == nome).first()
            if not cat:
                cat = Categoria(nome=nome, ativo=True)
                db.add(cat)
                db.flush()
            categorias_map[nome] = cat.id

        if db.query(Produto).count() == 0:
            produtos_iniciais = [
                ("Queijo Colonial Tradicional", "Queijo artesanal maturado da região Oeste (peça ~800g).", Decimal("45.90"), 25, "Queijos"),
                ("Queijo Colonial com Ervas Finas", "Queijo colonial temperado com orégano e ervas frescas.", Decimal("49.90"), 18, "Queijos"),
                ("Queijo Prato Colonial Maturado", "Sabor suave e textura macia, produzido em propriedade familiar.", Decimal("52.00"), 12, "Queijos"),
                ("Queijo Sardo Colonial", "Queijo de massa dura e sabor marcante, ideal para ralar.", Decimal("58.50"), 8, "Queijos"),
                ("Queijo Provolone Defumado", "Defumado lentamente com lenha frutífera.", Decimal("47.90"), 15, "Queijos"),
                ("Salame Colonial Tradicional", "Salame tipo italiano curado artesanalmente (~500g).", Decimal("38.90"), 30, "Embutidos"),
                ("Salame Colonial com Pimenta", "Salame artesanal com toque suave de pimenta calabresa.", Decimal("42.00"), 20, "Embutidos"),
                ("Copa Defumada Artesanal", "Corte suíno nobre curado e defumado (~400g).", Decimal("64.90"), 10, "Embutidos"),
                ("Bacon Defumado Colonial", "Barriga suína defumada na brasa, peça de 500g.", Decimal("35.00"), 22, "Embutidos"),
                ("Linguiça Colonial Defumada", "Linguiça pura suína temperada com alho e especiarias.", Decimal("29.90"), 40, "Embutidos"),
                ("Mel Puro de Flores Silvestres", "Mel 100% puro colhido no Oeste Catarinense (pote 500g).", Decimal("42.00"), 15, "Doces e Geleias"),
                ("Geleia Artesanal de Uva", "Feita com uvas da safra regional, sem conservantes (300g).", Decimal("18.50"), 25, "Doces e Geleias"),
                ("Geleia de Figo Colonial", "Doce cremoso de figos maduros cozidos no tacho (300g).", Decimal("19.90"), 18, "Doces e Geleias"),
                ("Chimia Tradicional de Abóbora", "Chimia colonial cremosa com especiarias (350g).", Decimal("16.00"), 30, "Doces e Geleias"),
                ("Schmier de Amora Silvestre", "Pasta colonial de amora preta da colônia (300g).", Decimal("22.00"), 14, "Doces e Geleias"),
            ]

            for nome, desc, preco, estoque, cat_nome in produtos_iniciais:
                texto_img = nome.replace(" ", "+")
                db.add(
                    Produto(
                        nome=nome,
                        descricao=desc,
                        preco=preco,
                        estoque=estoque,
                        imagem_url=f"https://placehold.co/400x300?text={texto_img}",
                        ativo=True,
                        categoria_id=categorias_map[cat_nome],
                    )
                )

        db.commit()
        print("Seed concluído com sucesso! (1 admin, 3 categorias, 15 produtos)")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()