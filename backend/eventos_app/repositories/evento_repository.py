"""Repositorio de acceso a datos para Eventos."""

from __future__ import annotations

from sqlalchemy import or_, select

from eventos_app.extensions import db
from eventos_app.models import Evento


class EventoRepository:
    @staticmethod
    def list_all(
        *,
        q: str | None = None,
        tipo: str | None = None,
        modalidad: str | None = None,
        estado: str | None = None,
    ) -> list[Evento]:
        stmt = select(Evento)

        if q:
            pattern = f"%{q.strip()}%"
            stmt = stmt.where(
                or_(
                    Evento.codigo.ilike(pattern),
                    Evento.titulo.ilike(pattern),
                    Evento.descripcion.ilike(pattern),
                    Evento.ponente.ilike(pattern),
                    Evento.ubicacion.ilike(pattern),
                )
            )
        if tipo:
            stmt = stmt.where(Evento.tipo == tipo)
        if modalidad:
            stmt = stmt.where(Evento.modalidad == modalidad)
        if estado:
            stmt = stmt.where(Evento.estado == estado)

        stmt = stmt.order_by(Evento.fecha_inicio.asc(), Evento.hora_inicio.asc())
        return list(db.session.scalars(stmt).all())

    @staticmethod
    def get_by_id(evento_id: int) -> Evento | None:
        return db.session.get(Evento, evento_id)

    @staticmethod
    def get_by_codigo(codigo: str) -> Evento | None:
        stmt = select(Evento).where(Evento.codigo == codigo.upper())
        return db.session.scalars(stmt).first()

    @staticmethod
    def create(data: dict) -> Evento:
        evento = Evento(**data)
        db.session.add(evento)
        db.session.commit()
        db.session.refresh(evento)
        return evento

    @staticmethod
    def update(evento: Evento, data: dict) -> Evento:
        for key, value in data.items():
            setattr(evento, key, value)
        db.session.commit()
        db.session.refresh(evento)
        return evento

    @staticmethod
    def delete(evento: Evento) -> None:
        db.session.delete(evento)
        db.session.commit()
