"""Blueprint RESTful para Inscripciones y Consulta de Inscritos."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from eventos_app.errors import ValidationError
from eventos_app.services import InscripcionService

inscripciones_bp = Blueprint(
    "inscripciones", __name__, url_prefix="/api/v1/inscripciones"
)


def _parse_optional_int(raw: str | None, field: str) -> int | None:
    if raw is None or raw == "":
        return None
    try:
        value = int(raw)
        if value < 1:
            raise ValueError
        return value
    except ValueError as exc:
        raise ValidationError(
            f"El parámetro '{field}' debe ser un entero positivo."
        ) from exc


@inscripciones_bp.get("")
def listar_inscripciones():
    evento_id = _parse_optional_int(request.args.get("evento_id"), "evento_id")
    participante_id = _parse_optional_int(
        request.args.get("participante_id"), "participante_id"
    )
    estado = request.args.get("estado") or None
    q = request.args.get("q") or None

    inscripciones = InscripcionService.listar_inscripciones(
        evento_id=evento_id,
        participante_id=participante_id,
        estado=estado,
        q=q,
    )
    return jsonify(
        {
            "items": [ins.to_dict() for ins in inscripciones],
            "total": len(inscripciones),
        }
    )


@inscripciones_bp.post("")
def crear_inscripcion():
    payload = request.get_json(silent=True)
    inscripcion = InscripcionService.inscribir_participante(payload)
    return jsonify(inscripcion.to_dict()), 201


@inscripciones_bp.patch("/<int:inscripcion_id>")
def actualizar_inscripcion(inscripcion_id: int):
    payload = request.get_json(silent=True)
    inscripcion = InscripcionService.actualizar_inscripcion(inscripcion_id, payload)
    return jsonify(inscripcion.to_dict())


@inscripciones_bp.delete("/<int:inscripcion_id>")
def eliminar_inscripcion(inscripcion_id: int):
    InscripcionService.eliminar_inscripcion(inscripcion_id)
    return jsonify(
        {"message": "Inscripción eliminada correctamente.", "id": inscripcion_id}
    )
