"""Modelo ORM para Eventos Académicos Universitarios."""

from __future__ import annotations

from datetime import datetime, timezone

from eventos_app.extensions import db


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Evento(db.Model):
    __tablename__ = "eventos"

    id = db.Column(db.Integer, primary_key=True)
    codigo = db.Column(db.String(30), unique=True, nullable=False, index=True)
    titulo = db.Column(db.String(180), nullable=False)
    descripcion = db.Column(db.Text, nullable=False)
    tipo = db.Column(db.String(40), nullable=False, index=True)
    modalidad = db.Column(db.String(30), nullable=False)
    fecha_inicio = db.Column(db.String(10), nullable=False, index=True)
    hora_inicio = db.Column(db.String(5), nullable=False)
    ubicacion = db.Column(db.String(180), nullable=False)
    ponente = db.Column(db.String(150), nullable=False)
    cupo_maximo = db.Column(db.Integer, nullable=False)
    estado = db.Column(db.String(30), nullable=False, default="Programado", index=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )

    inscripciones = db.relationship(
        "Inscripcion",
        back_populates="evento",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    @property
    def inscritos_count(self) -> int:
        return sum(1 for ins in self.inscripciones if ins.estado != "Cancelado")

    @property
    def cupos_disponibles(self) -> int:
        return max(0, self.cupo_maximo - self.inscritos_count)

    def to_summary(self) -> dict:
        return {
            "id": self.id,
            "codigo": self.codigo,
            "titulo": self.titulo,
            "tipo": self.tipo,
            "modalidad": self.modalidad,
            "fecha_inicio": self.fecha_inicio,
            "hora_inicio": self.hora_inicio,
            "estado": self.estado,
        }

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "codigo": self.codigo,
            "titulo": self.titulo,
            "descripcion": self.descripcion,
            "tipo": self.tipo,
            "modalidad": self.modalidad,
            "fecha_inicio": self.fecha_inicio,
            "hora_inicio": self.hora_inicio,
            "ubicacion": self.ubicacion,
            "ponente": self.ponente,
            "cupo_maximo": self.cupo_maximo,
            "inscritos_count": self.inscritos_count,
            "cupos_disponibles": self.cupos_disponibles,
            "estado": self.estado,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
