"""Validación y normalización de payloads para Inscripciones."""

from __future__ import annotations

from typing import Any

from eventos_app.errors import ValidationError

ESTADOS_INSCRIPCION = ("Inscrito", "Asistió", "Cancelado")


def validate_inscripcion_create(payload: Any) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValidationError("El cuerpo de la solicitud debe ser un objeto JSON válido.")

    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    for field in ("evento_id", "participante_id"):
        raw = payload.get(field)
        try:
            value = int(raw)
            if isinstance(raw, bool) or value < 1:
                raise ValueError
            cleaned[field] = value
        except (TypeError, ValueError):
            errors[field] = "Debe seleccionar un identificador válido."

    obs = payload.get("observaciones")
    if obs is not None:
        obs_clean = str(obs).strip()
        if len(obs_clean) > 250:
            errors["observaciones"] = "Las observaciones no deben superar los 250 caracteres."
        else:
            cleaned["observaciones"] = obs_clean or None
    else:
        cleaned["observaciones"] = None

    if errors:
        raise ValidationError("Datos de inscripción inválidos.", errors)

    return cleaned


def validate_inscripcion_update(payload: Any) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValidationError("El cuerpo de la solicitud debe ser un objeto JSON válido.")

    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    if "estado" in payload and payload["estado"] is not None:
        estado = str(payload["estado"]).strip()
        if estado not in ESTADOS_INSCRIPCION:
            errors["estado"] = (
                f"Estado inválido. Valores permitidos: {', '.join(ESTADOS_INSCRIPCION)}."
            )
        else:
            cleaned["estado"] = estado

    if "observaciones" in payload:
        obs = "" if payload["observaciones"] is None else str(payload["observaciones"]).strip()
        if len(obs) > 250:
            errors["observaciones"] = "Las observaciones no deben superar los 250 caracteres."
        else:
            cleaned["observaciones"] = obs or None

    if not cleaned and not errors:
        raise ValidationError("Debe enviar 'estado' u 'observaciones' para actualizar.")

    if errors:
        raise ValidationError("Datos de actualización inválidos.", errors)

    return cleaned
