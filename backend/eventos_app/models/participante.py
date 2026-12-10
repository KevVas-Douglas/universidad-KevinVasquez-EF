"""Modelo ORM para Participantes (Estudiantes y Docentes)."""

from __future__ import annotations

from datetime import datetime, timezone

from eventos_app.extensions import db


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Participante(db.Model):
    __tablename__ = "participantes"

    id = db.Column(db.Integer, primary_key=True)
    codigo = db.Column(db.String(30), unique=True, nullable=False, index=True)
    nombres = db.Column(db.String(100), nullable=False)
    apellidos = db.Column(db.String(100), nullable=False)
    correo = db.Column(db.String(150), unique=True, nullable=False, index=True)
    tipo = db.Column(db.String(30), nullable=False, index=True)
    facultad = db.Column(db.String(120), nullable=False)
    telefono = db.Column(db.String(25), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )

    inscripciones = db.relationship(
        "Inscripcion",
        back_populates="participante",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    @property
    def nombre_completo(self) -> str:
        return f"{self.nombres} {self.apellidos}".strip()

    @property
    def inscripciones_count(self) -> int:
        return sum(1 for ins in self.inscripciones if ins.estado != "Cancelado")

    def to_summary(self) -> dict:
        return {
            "id": self.id,
            "codigo": self.codigo,
            "nombres": self.nombres,
            "apellidos": self.apellidos,
            "nombre_completo": self.nombre_completo,
            "correo": self.correo,
            "tipo": self.tipo,
            "facultad": self.facultad,
        }

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "codigo": self.codigo,
            "nombres": self.nombres,
            "apellidos": self.apellidos,
            "nombre_completo": self.nombre_completo,
            "correo": self.correo,
            "tipo": self.tipo,
            "facultad": self.facultad,
            "telefono": self.telefono or "",
            "inscripciones_count": self.inscripciones_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
