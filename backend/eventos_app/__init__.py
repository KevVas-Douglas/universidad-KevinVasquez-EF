"""Application Factory del backend de Eventos Universitarios."""

from __future__ import annotations

import logging
import uuid
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from flask import Flask, g, request
from flask_cors import CORS

from eventos_app.config import Config
from eventos_app.errors import register_error_handlers
from eventos_app.extensions import db
from eventos_app.routes import (
    eventos_bp,
    health_bp,
    inscripciones_bp,
    participantes_bp,
)
from eventos_app.seed import seed_initial_data

load_dotenv()


def create_app(
    config_object: type[Config] | str = Config,
    config_override: dict[str, Any] | None = None,
) -> Flask:
    """Crea y configura la instancia Flask de la API REST."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    if config_override:
        app.config.update(config_override)

    # Garantizar directorio de SQLite si se usa archivo local
    db_uri = str(app.config.get("SQLALCHEMY_DATABASE_URI", ""))
    if db_uri.startswith("sqlite:///") and not db_uri.endswith(":memory:"):
        sqlite_path = Path(db_uri.replace("sqlite:///", "", 1))
        sqlite_path.parent.mkdir(parents=True, exist_ok=True)

    app.json.sort_keys = False
    app.json.ensure_ascii = False
    app.url_map.strict_slashes = False

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )

    CORS(app)
    db.init_app(app)

    @app.before_request
    def attach_request_id() -> None:
        g.request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())

    @app.after_request
    def add_trace_headers(response):
        response.headers["X-Request-ID"] = getattr(g, "request_id", "")
        response.headers["X-Service"] = app.config.get(
            "SERVICE_NAME", "eventos-universitarios-api"
        )
        return response

    app.register_blueprint(health_bp)
    app.register_blueprint(eventos_bp)
    app.register_blueprint(participantes_bp)
    app.register_blueprint(inscripciones_bp)
    register_error_handlers(app)

    if app.config.get("AUTO_CREATE_TABLES", True):
        with app.app_context():
            from eventos_app.models import Evento, Inscripcion, Participante  # noqa: F401

            db.create_all()
            if app.config.get("SEED_DEMO_DATA", False):
                seed_initial_data()

    return app
