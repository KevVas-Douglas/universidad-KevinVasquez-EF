"""Repositorio de acceso a datos para Participantes."""

from __future__ import annotations

from sqlalchemy import or_, select

from eventos_app.extensions import db
from eventos_app.models import Participante


class ParticipanteRepository:
    @staticmethod
    def list_all(
        *,
        q: str | None = None,
        tipo: str | None = None,
        facultad: str | None = None,
    ) -> list[Participante]:
        stmt = select(Participante)

        if q:
            pattern = f"%{q.strip()}%"
            stmt = stmt.where(
                or_(
                    Participante.codigo.ilike(pattern),
                    Participante.nombres.ilike(pattern),
                    Participante.apellidos.ilike(pattern),
                    Participante.correo.ilike(pattern),
                    Participante.facultad.ilike(pattern),
                )
            )
        if tipo:
            stmt = stmt.where(Participante.tipo == tipo)
        if facultad:
            stmt = stmt.where(Participante.facultad.ilike(f"%{facultad.strip()}%"))

        stmt = stmt.order_by(Participante.apellidos.asc(), Participante.nombres.asc())
        return list(db.session.scalars(stmt).all())

    @staticmethod
    def get_by_id(participante_id: int) -> Participante | None:
        return db.session.get(Participante, participante_id)

    @staticmethod
    def get_by_codigo(codigo: str) -> Participante | None:
        stmt = select(Participante).where(Participante.codigo == codigo.upper())
        return db.session.scalars(stmt).first()

    @staticmethod
    def get_by_correo(correo: str) -> Participante | None:
        stmt = select(Participante).where(Participante.correo == correo.lower())
        return db.session.scalars(stmt).first()

    @staticmethod
    def create(data: dict) -> Participante:
        participante = Participante(**data)
        db.session.add(participante)
        db.session.commit()
        db.session.refresh(participante)
        return participante

    @staticmethod
    def update(participante: Participante, data: dict) -> Participante:
        for key, value in data.items():
            setattr(participante, key, value)
        db.session.commit()
        db.session.refresh(participante)
        return participante

    @staticmethod
    def delete(participante: Participante) -> None:
        db.session.delete(participante)
        db.session.commit()
