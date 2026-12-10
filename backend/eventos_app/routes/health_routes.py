"""Rutas de salud, catálogo API, OpenAPI y métricas del Dashboard."""

from __future__ import annotations

from collections import Counter

from flask import Blueprint, jsonify
from sqlalchemy import text

from eventos_app.extensions import db
from eventos_app.openapi import build_openapi_spec
from eventos_app.repositories import (
    EventoRepository,
    InscripcionRepository,
    ParticipanteRepository,
)

health_bp = Blueprint("health", __name__)


@health_bp.get("/")
def index():
    return jsonify(
        {
            "service": "eventos-universitarios-api",
            "version": "1.0.0",
            "description": "API REST para la gestión de eventos académicos universitarios, participantes e inscripciones.",
            "endpoints": {
                "health": "/health",
                "openapi": "/api/v1/openapi.json",
                "resumen": "/api/v1/resumen",
                "eventos": "/api/v1/eventos",
                "participantes": "/api/v1/participantes",
                "inscripciones": "/api/v1/inscripciones",
            },
        }
    )


@health_bp.get("/health")
def health():
    try:
        db.session.execute(text("SELECT 1"))
        db_status = "up"
        code = 200
    except Exception as exc:  # pragma: no cover
        db_status = f"error: {exc}"
        code = 503

    return (
        jsonify(
            {
                "status": "ok" if code == 200 else "degraded",
                "service": "eventos-universitarios-api",
                "database": db_status,
            }
        ),
        code,
    )


@health_bp.get("/api/v1/openapi.json")
def openapi_spec():
    return jsonify(build_openapi_spec())


@health_bp.get("/api/v1/resumen")
def resumen_dashboard():
    eventos = EventoRepository.list_all()
    participantes = ParticipanteRepository.list_all()
    inscripciones = InscripcionRepository.list_all()

    eventos_activos = [e for e in eventos if e.estado in ("Programado", "En curso")]
    inscripciones_activas = [i for i in inscripciones if i.estado != "Cancelado"]
    cupos_totales = sum(e.cupo_maximo for e in eventos_activos)
    cupos_ocupados = sum(e.inscritos_count for e in eventos_activos)
    tasa_ocupacion = (
        round((cupos_ocupados / cupos_totales) * 100, 1) if cupos_totales > 0 else 0.0
    )

    por_tipo = Counter(e.tipo for e in eventos)
    por_modalidad = Counter(e.modalidad for e in eventos)
    participantes_por_tipo = Counter(p.tipo for p in participantes)

    return jsonify(
        {
            "kpis": {
                "total_eventos": len(eventos),
                "eventos_activos": len(eventos_activos),
                "total_participantes": len(participantes),
                "total_inscripciones": len(inscripciones_activas),
                "tasa_ocupacion": tasa_ocupacion,
            },
            "distribucion": {
                "eventos_por_tipo": dict(por_tipo),
                "eventos_por_modalidad": dict(por_modalidad),
                "participantes_por_tipo": dict(participantes_por_tipo),
            },
            "proximos_eventos": [e.to_dict() for e in eventos_activos[:4]],
            "ultimas_inscripciones": [i.to_dict() for i in inscripciones[:5]],
        }
    )
