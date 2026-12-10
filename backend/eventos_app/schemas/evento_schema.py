"""Validación y normalización de payloads para Eventos."""

from __future__ import annotations

import re
from typing import Any

from eventos_app.errors import ValidationError

TIPOS_EVENTO = ("Conferencia", "Taller", "Seminario", "Congreso")
MODALIDADES_EVENTO = ("Presencial", "Virtual", "Híbrida")
ESTADOS_EVENTO = ("Programado", "En curso", "Finalizado", "Cancelado")

DATE_REGEX = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TIME_REGEX = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def validate_evento_payload(
    payload: Any,
    *,
    partial: bool = False,
) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValidationError("El cuerpo de la solicitud debe ser un objeto JSON válido.")

    required_fields = [
        "codigo",
        "titulo",
        "descripcion",
        "tipo",
        "modalidad",
        "fecha_inicio",
        "hora_inicio",
        "ubicacion",
        "ponente",
        "cupo_maximo",
    ]

    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    if not partial:
        for field in required_fields:
            value = payload.get(field)
            if value is None or (isinstance(value, str) and not value.strip()):
                errors[field] = "Este campo es obligatorio."

    text_limits = {
        "codigo": (3, 30),
        "titulo": (4, 180),
        "descripcion": (10, 2000),
        "ubicacion": (3, 180),
        "ponente": (3, 150),
    }

    for field, (min_len, max_len) in text_limits.items():
        if field in payload and payload[field] is not None:
            raw = str(payload[field]).strip()
            if field == "codigo":
                raw = raw.upper()
            if len(raw) < min_len or len(raw) > max_len:
                errors[field] = f"Debe tener entre {min_len} y {max_len} caracteres."
            else:
                cleaned[field] = raw

    if "tipo" in payload and payload["tipo"] is not None:
        tipo = str(payload["tipo"]).strip()
        if tipo not in TIPOS_EVENTO:
            errors["tipo"] = f"Tipo inválido. Valores permitidos: {', '.join(TIPOS_EVENTO)}."
        else:
            cleaned["tipo"] = tipo

    if "modalidad" in payload and payload["modalidad"] is not None:
        modalidad = str(payload["modalidad"]).strip()
        if modalidad not in MODALIDADES_EVENTO:
            errors["modalidad"] = (
                f"Modalidad inválida. Valores permitidos: {', '.join(MODALIDADES_EVENTO)}."
            )
        else:
            cleaned["modalidad"] = modalidad

    if "fecha_inicio" in payload and payload["fecha_inicio"] is not None:
        fecha = str(payload["fecha_inicio"]).strip()
        if not DATE_REGEX.match(fecha):
            errors["fecha_inicio"] = "La fecha debe tener formato YYYY-MM-DD."
        else:
            cleaned["fecha_inicio"] = fecha

    if "hora_inicio" in payload and payload["hora_inicio"] is not None:
        hora = str(payload["hora_inicio"]).strip()
        if not TIME_REGEX.match(hora):
            errors["hora_inicio"] = "La hora debe tener formato HH:MM (24 horas)."
        else:
            cleaned["hora_inicio"] = hora

    if "cupo_maximo" in payload and payload["cupo_maximo"] is not None:
        try:
            cupo = int(payload["cupo_maximo"])
            if isinstance(payload["cupo_maximo"], bool) or cupo < 1 or cupo > 2000:
                raise ValueError
            cleaned["cupo_maximo"] = cupo
        except (TypeError, ValueError):
            errors["cupo_maximo"] = "El cupo máximo debe ser un número entero entre 1 y 2000."

    if "estado" in payload and payload["estado"] is not None:
        estado = str(payload["estado"]).strip()
        if estado not in ESTADOS_EVENTO:
            errors["estado"] = (
                f"Estado inválido. Valores permitidos: {', '.join(ESTADOS_EVENTO)}."
            )
        else:
            cleaned["estado"] = estado
    elif not partial:
        cleaned["estado"] = "Programado"

    if partial and not cleaned and not errors:
        raise ValidationError("Debe enviar al menos un campo válido para actualizar.")

    if errors:
        raise ValidationError("Existen errores de validación en los datos del evento.", errors)

    return cleaned
