"""Punto de entrada del backend de Gestión de Eventos Universitarios."""

import os

from eventos_app import create_app

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("BACKEND_PORT", "5000"))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    app.run(host="0.0.0.0", port=port, debug=debug)
