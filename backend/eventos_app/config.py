"""Configuración de entornos para el backend de Eventos Universitarios."""

from __future__ import annotations

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_SQLITE_PATH = BASE_DIR / "instance" / "eventos_uc.db"


class Config:
    """Configuración base (SQLite local por defecto o PostgreSQL vía DATABASE_URL)."""

    SERVICE_NAME = "eventos-universitarios-api"
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{DEFAULT_SQLITE_PATH}",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}
    AUTO_CREATE_TABLES = os.getenv("AUTO_CREATE_TABLES", "true").lower() == "true"
    SEED_DEMO_DATA = os.getenv("SEED_DEMO_DATA", "true").lower() == "true"
    JSON_AS_ASCII = False


class TestingConfig(Config):
    """Configuración aislada en memoria para la suite de Pytest."""

    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")
    AUTO_CREATE_TABLES = True
    SEED_DEMO_DATA = False
