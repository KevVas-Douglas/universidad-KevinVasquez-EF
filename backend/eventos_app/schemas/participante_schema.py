"""Validación y normalización de payloads para Participantes."""

from __future__ import annotations

import re
from typing import Any

from eventos_app.errors import ValidationError

TIPOS_PARTICIPANTE = ("Estudiante", "Docente")
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_participante_payload(
    payload: Any,
    *,
    partial: bool = False,
) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValidationError("El cuerpo de la solicitud debe ser un objeto JSON válido.")

    required_fields = ["codigo", "nombres", "apellidos", "correo", "tipo", "facultad"]
    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    if not partial:
        for field in required_fields:
            value = payload.get(field)
            if value is None or (isinstance(value, str) and not value.strip()):
                errors[field] = "Este campo es obligatorio."

    text_limits = {
        "codigo": (3, 30),
        "nombres": (2, 100),
        "apellidos": (2, 100),
        "facultad": (3, 120),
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

    if "correo" in payload and payload["correo"] is not None:
        correo = str(payload["correo"]).strip().lower()
        if not EMAIL_REGEX.match(correo) or len(correo) > 150:
            errors["correo"] = "Debe ingresar un correo electrónico válido."
        else:
            cleaned["correo"] = correo

    if "tipo" in payload and payload["tipo"] is not None:
        tipo = str(payload["tipo"]).strip()
        if tipo not in TIPOS_PARTICIPANTE:
            errors["tipo"] = (
                f"Tipo inválido. Valores permitidos: {', '.join(TIPOS_PARTICIPANTE)}."
            )
        else:
            cleaned["tipo"] = tipo

    if "telefono" in payload:
        raw_tel = "" if payload["telefono"] is None else str(payload["telefono"]).strip()
        if raw_tel and len(raw_tel) > 25:
            errors["telefono"] = "El teléfono no debe superar los 25 caracteres."
        else:
            cleaned["telefono"] = raw_tel or None

    if partial and not cleaned and not errors:
        raise ValidationError("Debe enviar al menos un campo válido para actualizar.")

    if errors:
        raise ValidationError(
            "Existen errores de validación en los datos del participante.",
            errors,
        )

    return cleaned
