"""Exportación de Blueprints REST."""

from eventos_app.routes.evento_routes import eventos_bp
from eventos_app.routes.health_routes import health_bp
from eventos_app.routes.inscripcion_routes import inscripciones_bp
from eventos_app.routes.participante_routes import participantes_bp

__all__ = ["health_bp", "eventos_bp", "participantes_bp", "inscripciones_bp"]
