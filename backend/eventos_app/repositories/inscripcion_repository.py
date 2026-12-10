"""Repositorio de acceso a datos para Inscripciones."""

from __future__ import annotations

from sqlalchemy import or_, select
from sqlalchemy.orm import joinedload

from eventos_app.extensions import db
from eventos_app.models import Evento, Inscripcion, Participante


class InscripcionRepository:
    @staticmethod
    def list_all(
        *,
        evento_id: int | None = None,
        participante_id: int | None = None,
        estado: str | None = None,
        q: str | None = None,
    ) -> list[Inscripcion]:
        stmt = (
            select(Inscripcion)
            .options(joinedload(Inscripcion.evento), joinedload(Inscripcion.participante))
            .join(Inscripcion.evento)
            .join(Inscripcion.participante)
        )

        if evento_id is not None:
            stmt = stmt.where(Inscripcion.evento_id == evento_id)
        if participante_id is not None:
            stmt = stmt.where(Inscripcion.participante_id == participante_id)
        if estado:
            stmt = stmt.where(Inscripcion.estado == estado)
        if q:
            pattern = f"%{q.strip()}%"
            stmt = stmt.where(
                or_(
                    Evento.titulo.ilike(pattern),
                    Evento.codigo.ilike(pattern),
                    Participante.nombres.ilike(pattern),
                    Participante.apellidos.ilike(pattern),
                    Participante.correo.ilike(pattern),
                    Participante.codigo.ilike(pattern),
                )
            )

        stmt = stmt.order_by(Inscripcion.fecha_inscripcion.desc())
        return list(db.session.scalars(stmt).unique().all())

    @staticmethod
    def get_by_id(inscripcion_id: int) -> Inscripcion | None:
        return db.session.get(Inscripcion, inscripcion_id)

    @staticmethod
    def get_by_pair(evento_id: int, participante_id: int) -> Inscripcion | None:
        stmt = select(Inscripcion).where(
            Inscripcion.evento_id == evento_id,
            Inscripcion.participante_id == participante_id,
        )
        return db.session.scalars(stmt).first()

    @staticmethod
    def create(data: dict) -> Inscripcion:
        inscripcion = Inscripcion(**data)
        db.session.add(inscripcion)
        db.session.commit()
        db.session.refresh(inscripcion)
        return inscripcion

    @staticmethod
    def update(inscripcion: Inscripcion, data: dict) -> Inscripcion:
        for key, value in data.items():
            setattr(inscripcion, key, value)
        db.session.commit()
        db.session.refresh(inscripcion)
        return inscripcion

    @staticmethod
    def delete(inscripcion: Inscripcion) -> None:
        db.session.delete(inscripcion)
        db.session.commit()
