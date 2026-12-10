"""Fixtures compartidas para pruebas Pytest del backend."""

from __future__ import annotations

import pytest

from eventos_app import create_app
from eventos_app.config import TestingConfig
from eventos_app.extensions import db


@pytest.fixture
def app():
    application = create_app(TestingConfig)
    with application.app_context():
        db.create_all()
        yield application
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def sample_evento_payload():
    return {
        "codigo": "EVT-2026-100",
        "titulo": "Taller de React y Testing",
        "descripcion": "Sesión práctica de pruebas automatizadas con Jest y RTL.",
        "tipo": "Taller",
        "modalidad": "Presencial",
        "fecha_inicio": "2026-12-20",
        "hora_inicio": "10:00",
        "ubicacion": "Laboratorio B-204",
        "ponente": "Ing. Laura Morales",
        "cupo_maximo": 2,
        "estado": "Programado",
    }


@pytest.fixture
def sample_participante_payload():
    return {
        "codigo": "EST-2026-100",
        "nombres": "Lucía Fernanda",
        "apellidos": "Salazar Gómez",
        "correo": "lucia.salazar@universidad.edu.pe",
        "tipo": "Estudiante",
        "facultad": "Ingeniería",
        "telefono": "987111222",
    }
