"""Modelo ORM para Inscripciones de Participantes en Eventos."""

from __future__ import annotations

from datetime import datetime, timezone

from eventos_app.extensions import db


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Inscripcion(db.Model):
    __tablename__ = "inscripciones"
    __table_args__ = (
        db.UniqueConstraint(
            "evento_id",
            "participante_id",
            name="uq_inscripcion_evento_participante",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    evento_id = db.Column(
        db.Integer,
        db.ForeignKey("eventos.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    participante_id = db.Column(
        db.Integer,
        db.ForeignKey("participantes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    estado = db.Column(db.String(30), nullable=False, default="Inscrito")
    observaciones = db.Column(db.String(250), nullable=True)
    fecha_inscripcion = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )

    evento = db.relationship("Evento", back_populates="inscripciones")
    participante = db.relationship("Participante", back_populates="inscripciones")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "evento_id": self.evento_id,
            "participante_id": self.participante_id,
            "estado": self.estado,
            "observaciones": self.observaciones or "",
            "fecha_inscripcion": (
                self.fecha_inscripcion.isoformat() if self.fecha_inscripcion else None
            ),
            "evento": self.evento.to_summary() if self.evento else None,
            "participante": (
                self.participante.to_summary() if self.participante else None
            ),
        }
