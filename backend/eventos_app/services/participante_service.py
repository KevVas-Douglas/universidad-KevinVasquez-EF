"""Reglas de negocio para la gestión de Participantes."""

from __future__ import annotations

from typing import Any

from eventos_app.errors import ConflictError, NotFoundError
from eventos_app.models import Participante
from eventos_app.repositories import ParticipanteRepository
from eventos_app.schemas import validate_participante_payload


class ParticipanteService:
    @staticmethod
    def listar_participantes(
        *,
        q: str | None = None,
        tipo: str | None = None,
        facultad: str | None = None,
    ) -> list[Participante]:
        return ParticipanteRepository.list_all(q=q, tipo=tipo, facultad=facultad)

    @staticmethod
    def obtener_participante(participante_id: int) -> Participante:
        participante = ParticipanteRepository.get_by_id(participante_id)
        if not participante:
            raise NotFoundError(
                f"No se encontró el participante con ID {participante_id}."
            )
        return participante

    @staticmethod
    def crear_participante(payload: Any) -> Participante:
        data = validate_participante_payload(payload, partial=False)

        if ParticipanteRepository.get_by_codigo(data["codigo"]):
            raise ConflictError(
                f"Ya existe un participante con el código '{data['codigo']}'."
            )
        if ParticipanteRepository.get_by_correo(data["correo"]):
            raise ConflictError(
                f"Ya existe un participante registrado con el correo '{data['correo']}'."
            )

        return ParticipanteRepository.create(data)

    @staticmethod
    def actualizar_participante(
        participante_id: int,
        payload: Any,
        *,
        partial: bool = False,
    ) -> Participante:
        participante = ParticipanteService.obtener_participante(participante_id)
        data = validate_participante_payload(payload, partial=partial)

        nuevo_codigo = data.get("codigo")
        if nuevo_codigo and nuevo_codigo != participante.codigo:
            if ParticipanteRepository.get_by_codigo(nuevo_codigo):
                raise ConflictError(
                    f"Ya existe otro participante con el código '{nuevo_codigo}'."
                )

        nuevo_correo = data.get("correo")
        if nuevo_correo and nuevo_correo != participante.correo:
            if ParticipanteRepository.get_by_correo(nuevo_correo):
                raise ConflictError(
                    f"Ya existe otro participante con el correo '{nuevo_correo}'."
                )

        return ParticipanteRepository.update(participante, data)

    @staticmethod
    def eliminar_participante(participante_id: int) -> None:
        participante = ParticipanteService.obtener_participante(participante_id)
        ParticipanteRepository.delete(participante)
