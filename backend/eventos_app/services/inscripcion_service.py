"""Reglas de negocio para Inscripciones de Participantes en Eventos."""

from __future__ import annotations

from typing import Any

from eventos_app.errors import ConflictError, NotFoundError, ValidationError
from eventos_app.models import Inscripcion
from eventos_app.repositories import (
    EventoRepository,
    InscripcionRepository,
    ParticipanteRepository,
)
from eventos_app.schemas import (
    validate_inscripcion_create,
    validate_inscripcion_update,
)


class InscripcionService:
    @staticmethod
    def listar_inscripciones(
        *,
        evento_id: int | None = None,
        participante_id: int | None = None,
        estado: str | None = None,
        q: str | None = None,
    ) -> list[Inscripcion]:
        return InscripcionRepository.list_all(
            evento_id=evento_id,
            participante_id=participante_id,
            estado=estado,
            q=q,
        )

    @staticmethod
    def listar_inscritos_por_evento(evento_id: int) -> list[Inscripcion]:
        evento = EventoRepository.get_by_id(evento_id)
        if not evento:
            raise NotFoundError(f"No se encontró el evento con ID {evento_id}.")
        return InscripcionRepository.list_all(evento_id=evento_id)

    @staticmethod
    def obtener_inscripcion(inscripcion_id: int) -> Inscripcion:
        inscripcion = InscripcionRepository.get_by_id(inscripcion_id)
        if not inscripcion:
            raise NotFoundError(
                f"No se encontró la inscripción con ID {inscripcion_id}."
            )
        return inscripcion

    @staticmethod
    def inscribir_participante(payload: Any) -> Inscripcion:
        data = validate_inscripcion_create(payload)

        evento = EventoRepository.get_by_id(data["evento_id"])
        if not evento:
            raise NotFoundError(
                f"No se encontró el evento con ID {data['evento_id']}."
            )

        participante = ParticipanteRepository.get_by_id(data["participante_id"])
        if not participante:
            raise NotFoundError(
                f"No se encontró el participante con ID {data['participante_id']}."
            )

        if evento.estado in ("Cancelado", "Finalizado"):
            raise ValidationError(
                f"No es posible inscribirse en un evento con estado '{evento.estado}'."
            )

        existente = InscripcionRepository.get_by_pair(evento.id, participante.id)
        if existente:
            raise ConflictError(
                f"{participante.nombre_completo} ya se encuentra registrado en '{evento.titulo}'."
            )

        if evento.cupos_disponibles <= 0:
            raise ConflictError(
                f"El evento '{evento.titulo}' ha alcanzado su cupo máximo ({evento.cupo_maximo})."
            )

        return InscripcionRepository.create(data)

    @staticmethod
    def actualizar_inscripcion(inscripcion_id: int, payload: Any) -> Inscripcion:
        inscripcion = InscripcionService.obtener_inscripcion(inscripcion_id)
        data = validate_inscripcion_update(payload)

        nuevo_estado = data.get("estado")
        if (
            nuevo_estado in ("Inscrito", "Asistió")
            and inscripcion.estado == "Cancelado"
            and inscripcion.evento.cupos_disponibles <= 0
        ):
            raise ConflictError(
                "No se puede reactivar la inscripción porque el evento no tiene cupos disponibles."
            )

        return InscripcionRepository.update(inscripcion, data)

    @staticmethod
    def eliminar_inscripcion(inscripcion_id: int) -> None:
        inscripcion = InscripcionService.obtener_inscripcion(inscripcion_id)
        InscripcionRepository.delete(inscripcion)
