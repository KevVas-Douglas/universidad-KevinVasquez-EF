"""Excepciones de dominio y manejadores globales de errores JSON."""

from __future__ import annotations

from typing import Any

from flask import Flask, g, jsonify
from werkzeug.exceptions import HTTPException


class AppError(Exception):
    """Excepción base con código HTTP y estructura JSON uniforme."""

    status_code = 400
    error_code = "BadRequest"

    def __init__(self, message: str, details: dict[str, Any] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.details = details or {}


class ValidationError(AppError):
    status_code = 400
    error_code = "ValidationError"


class NotFoundError(AppError):
    status_code = 404
    error_code = "NotFoundError"


class ConflictError(AppError):
    status_code = 409
    error_code = "ConflictError"


def register_error_handlers(app: Flask) -> None:
    """Registra respuestas JSON homogéneas para errores controlados e inesperados."""

    @app.errorhandler(AppError)
    def handle_app_error(exc: AppError):
        payload: dict[str, Any] = {
            "error": exc.error_code,
            "message": exc.message,
            "request_id": getattr(g, "request_id", None),
        }
        if exc.details:
            payload["details"] = exc.details
        return jsonify(payload), exc.status_code

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException):
        return (
            jsonify(
                {
                    "error": exc.name.replace(" ", ""),
                    "message": exc.description or "Error HTTP en la solicitud.",
                    "request_id": getattr(g, "request_id", None),
                }
            ),
            exc.code or 500,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_error(exc: Exception):
        app.logger.exception("Error inesperado en el servidor: %s", exc)
        return (
            jsonify(
                {
                    "error": "InternalServerError",
                    "message": "Ocurrió un error interno en el servidor.",
                    "request_id": getattr(g, "request_id", None),
                }
            ),
            500,
        )
