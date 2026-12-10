"""Especificación OpenAPI 3.0.3 de la API REST de Eventos Universitarios."""

from __future__ import annotations


def build_openapi_spec() -> dict:
    return {
        "openapi": "3.0.3",
        "info": {
            "title": "API REST — Plataforma de Gestión de Eventos Universitarios",
            "version": "1.0.0",
            "description": (
                "Servicios RESTful para gestionar eventos académicos, "
                "participantes (estudiantes y docentes) e inscripciones."
            ),
        },
        "paths": {
            "/health": {
                "get": {
                    "summary": "Verificar estado del servicio y la base de datos",
                    "responses": {"200": {"description": "Servicio operativo"}},
                }
            },
            "/api/v1/resumen": {
                "get": {
                    "summary": "Obtener KPIs y resumen para el dashboard",
                    "responses": {"200": {"description": "Métricas consolidadas"}},
                }
            },
            "/api/v1/eventos": {
                "get": {
                    "summary": "Listar y buscar eventos (?q, ?tipo, ?modalidad, ?estado)",
                    "responses": {"200": {"description": "Listado de eventos"}},
                },
                "post": {
                    "summary": "Registrar un nuevo evento académico",
                    "responses": {
                        "201": {"description": "Evento creado"},
                        "400": {"description": "Error de validación"},
                        "409": {"description": "Código duplicado"},
                    },
                },
            },
            "/api/v1/eventos/{id}": {
                "get": {
                    "summary": "Obtener detalle de un evento y sus inscritos",
                    "responses": {
                        "200": {"description": "Detalle del evento"},
                        "404": {"description": "Evento no encontrado"},
                    },
                },
                "put": {
                    "summary": "Actualizar completamente un evento",
                    "responses": {"200": {"description": "Evento actualizado"}},
                },
                "patch": {
                    "summary": "Actualizar parcialmente un evento",
                    "responses": {"200": {"description": "Evento actualizado"}},
                },
                "delete": {
                    "summary": "Eliminar un evento",
                    "responses": {"200": {"description": "Evento eliminado"}},
                },
            },
            "/api/v1/eventos/{id}/inscritos": {
                "get": {
                    "summary": "Consultar participantes inscritos en un evento",
                    "responses": {"200": {"description": "Listado de inscritos"}},
                }
            },
            "/api/v1/participantes": {
                "get": {
                    "summary": "Listar y buscar participantes (?q, ?tipo, ?facultad)",
                    "responses": {"200": {"description": "Listado de participantes"}},
                },
                "post": {
                    "summary": "Registrar un participante (estudiante o docente)",
                    "responses": {
                        "201": {"description": "Participante creado"},
                        "400": {"description": "Error de validación"},
                        "409": {"description": "Código o correo duplicado"},
                    },
                },
            },
            "/api/v1/participantes/{id}": {
                "get": {"summary": "Consultar participante por ID"},
                "put": {"summary": "Actualizar participante"},
                "patch": {"summary": "Actualizar parcialmente participante"},
                "delete": {"summary": "Eliminar participante"},
            },
            "/api/v1/inscripciones": {
                "get": {
                    "summary": "Consultar inscripciones (?evento_id, ?participante_id, ?estado, ?q)",
                    "responses": {"200": {"description": "Listado de inscripciones"}},
                },
                "post": {
                    "summary": "Inscribir un participante en un evento",
                    "responses": {
                        "201": {"description": "Inscripción registrada"},
                        "400": {"description": "Evento no disponible"},
                        "404": {"description": "Evento o participante inexistente"},
                        "409": {"description": "Inscripción duplicada o sin cupos"},
                    },
                },
            },
            "/api/v1/inscripciones/{id}": {
                "patch": {"summary": "Actualizar estado u observaciones de inscripción"},
                "delete": {"summary": "Eliminar inscripción"},
            },
        },
    }
