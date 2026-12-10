"""Exportación de repositorios."""

from eventos_app.repositories.evento_repository import EventoRepository
from eventos_app.repositories.inscripcion_repository import InscripcionRepository
from eventos_app.repositories.participante_repository import ParticipanteRepository

__all__ = ["EventoRepository", "ParticipanteRepository", "InscripcionRepository"]
