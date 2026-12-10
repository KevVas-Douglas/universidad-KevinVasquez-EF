"""Blueprint RESTful para la Gestión de Eventos."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from eventos_app.services import EventoService, InscripcionService

eventos_bp = Blueprint("eventos", __name__, url_prefix="/api/v1/eventos")


@eventos_bp.get("")
def listar_eventos():
    q = request.args.get("q") or None
    tipo = request.args.get("tipo") or None
    modalidad = request.args.get("modalidad") or None
    estado = request.args.get("estado") or None

    eventos = EventoService.listar_eventos(
        q=q,
        tipo=tipo,
        modalidad=modalidad,
        estado=estado,
    )
    return jsonify({"items": [e.to_dict() for e in eventos], "total": len(eventos)})


@eventos_bp.get("/<int:evento_id>")
def obtener_evento(evento_id: int):
    evento = EventoService.obtener_evento(evento_id)
    inscritos = InscripcionService.listar_inscritos_por_evento(evento_id)
    payload = evento.to_dict()
    payload["inscritos"] = [ins.to_dict() for ins in inscritos]
    return jsonify(payload)


@eventos_bp.get("/<int:evento_id>/inscritos")
def listar_inscritos_evento(evento_id: int):
    evento = EventoService.obtener_evento(evento_id)
    inscritos = InscripcionService.listar_inscritos_por_evento(evento_id)
    return jsonify(
        {
            "evento": evento.to_dict(),
            "items": [ins.to_dict() for ins in inscritos],
            "total": len(inscritos),
        }
    )


@eventos_bp.post("")
def crear_evento():
    payload = request.get_json(silent=True)
    evento = EventoService.crear_evento(payload)
    return jsonify(evento.to_dict()), 201


@eventos_bp.put("/<int:evento_id>")
def reemplazar_evento(evento_id: int):
    payload = request.get_json(silent=True)
    evento = EventoService.actualizar_evento(evento_id, payload, partial=False)
    return jsonify(evento.to_dict())


@eventos_bp.patch("/<int:evento_id>")
def actualizar_evento_parcial(evento_id: int):
    payload = request.get_json(silent=True)
    evento = EventoService.actualizar_evento(evento_id, payload, partial=True)
    return jsonify(evento.to_dict())


@eventos_bp.delete("/<int:evento_id>")
def eliminar_evento(evento_id: int):
    EventoService.eliminar_evento(evento_id)
    return jsonify({"message": "Evento eliminado correctamente.", "id": evento_id})
