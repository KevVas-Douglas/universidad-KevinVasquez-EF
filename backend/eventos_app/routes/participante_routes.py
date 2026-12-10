"""Blueprint RESTful para la Gestión de Participantes."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from eventos_app.services import ParticipanteService

participantes_bp = Blueprint(
    "participantes", __name__, url_prefix="/api/v1/participantes"
)


@participantes_bp.get("")
def listar_participantes():
    q = request.args.get("q") or None
    tipo = request.args.get("tipo") or None
    facultad = request.args.get("facultad") or None

    participantes = ParticipanteService.listar_participantes(
        q=q,
        tipo=tipo,
        facultad=facultad,
    )
    return jsonify(
        {
            "items": [p.to_dict() for p in participantes],
            "total": len(participantes),
        }
    )


@participantes_bp.get("/<int:participante_id>")
def obtener_participante(participante_id: int):
    participante = ParticipanteService.obtener_participante(participante_id)
    return jsonify(participante.to_dict())


@participantes_bp.post("")
def crear_participante():
    payload = request.get_json(silent=True)
    participante = ParticipanteService.crear_participante(payload)
    return jsonify(participante.to_dict()), 201


@participantes_bp.put("/<int:participante_id>")
def reemplazar_participante(participante_id: int):
    payload = request.get_json(silent=True)
    participante = ParticipanteService.actualizar_participante(
        participante_id, payload, partial=False
    )
    return jsonify(participante.to_dict())


@participantes_bp.patch("/<int:participante_id>")
def actualizar_participante_parcial(participante_id: int):
    payload = request.get_json(silent=True)
    participante = ParticipanteService.actualizar_participante(
        participante_id, payload, partial=True
    )
    return jsonify(participante.to_dict())


@participantes_bp.delete("/<int:participante_id>")
def eliminar_participante(participante_id: int):
    ParticipanteService.eliminar_participante(participante_id)
    return jsonify(
        {"message": "Participante eliminado correctamente.", "id": participante_id}
    )
