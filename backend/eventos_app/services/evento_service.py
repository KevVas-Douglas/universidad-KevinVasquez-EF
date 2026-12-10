"""Reglas de negocio para la gestión de Eventos."""

from __future__ import annotations

from typing import Any

from eventos_app.errors import ConflictError, NotFoundError, ValidationError
from eventos_app.models import Evento
from eventos_app.repositories import EventoRepository
from eventos_app.schemas import validate_evento_payload


class EventoService:
    @staticmethod
    def listar_eventos(
        *,
        q: str | None = None,
        tipo: str | None = None,
        modalidad: str | None = None,
        estado: str | None = None,
    ) -> list[Evento]:
        return EventoRepository.list_all(
            q=q,
            tipo=tipo,
            modalidad=modalidad,
            estado=estado,
        )

    @staticmethod
    def obtener_evento(evento_id: int) -> Evento:
        evento = EventoRepository.get_by_id(evento_id)
        if not evento:
            raise NotFoundError(f"No se encontró el evento con ID {evento_id}.")
        return evento

    @staticmethod
    def crear_evento(payload: Any) -> Evento:
        data = validate_evento_payload(payload, partial=False)
        existente = EventoRepository.get_by_codigo(data["codigo"])
        if existente:
            raise ConflictError(
                f"Ya existe un evento registrado con el código '{data['codigo']}'."
            )
        return EventoRepository.create(data)

    @staticmethod
    def actualizar_evento(evento_id: int, payload: Any, *, partial: bool = False) -> Evento:
        evento = EventoService.obtener_evento(evento_id)
        data = validate_evento_payload(payload, partial=partial)

        nuevo_codigo = data.get("codigo")
        if nuevo_codigo and nuevo_codigo != evento.codigo:
            existente = EventoRepository.get_by_codigo(nuevo_codigo)
            if existente:
                raise ConflictError(
                    f"Ya existe otro evento con el código '{nuevo_codigo}'."
                )

        nuevo_cupo = data.get("cupo_maximo")
        if nuevo_cupo is not None and nuevo_cupo < evento.inscritos_count:
            raise ValidationError(
                f"El cupo máximo ({nuevo_cupo}) no puede ser menor a los inscritos activos ({evento.inscritos_count}).",
                {"cupo_maximo": "Debe ser mayor o igual al número actual de inscritos."},
            )

        return EventoRepository.update(evento, data)

    @staticmethod
    def eliminar_evento(evento_id: int) -> None:
        evento = EventoService.obtener_evento(evento_id)
        EventoRepository.delete(evento)
