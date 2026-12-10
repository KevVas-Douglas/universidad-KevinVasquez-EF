"""Datos semilla iniciales (idempotentes) para demostración académica."""

from __future__ import annotations

from sqlalchemy import func, select

from eventos_app.extensions import db
from eventos_app.models import Evento, Inscripcion, Participante


def seed_initial_data() -> None:
    """Inserta eventos, participantes e inscripciones de ejemplo si la BD está vacía."""
    existing_events = db.session.scalar(select(func.count(Evento.id))) or 0
    if existing_events > 0:
        return

    eventos = [
        Evento(
            codigo="EVT-2026-001",
            titulo="Conferencia de Arquitectura Frontend con React",
            descripcion=(
                "Sesión magistral sobre diseño de componentes reutilizables, "
                "gestión moderna del estado y patrones escalables en React."
            ),
            tipo="Conferencia",
            modalidad="Presencial",
            fecha_inicio="2026-12-18",
            hora_inicio="10:00",
            ubicacion="Auditorio Principal — Campus Central",
            ponente="Mg. Roberto Fernández Salazar",
            cupo_maximo=80,
            estado="Programado",
        ),
        Evento(
            codigo="EVT-2026-002",
            titulo="Taller Práctico de Testing con Jest y React Testing Library",
            descripcion=(
                "Laboratorio guiado de pruebas unitarias, de componentes y de "
                "integración orientadas al comportamiento del usuario."
            ),
            tipo="Taller",
            modalidad="Híbrida",
            fecha_inicio="2026-12-20",
            hora_inicio="15:00",
            ubicacion="Laboratorio B-204 / Microsoft Teams",
            ponente="Ing. Valeria Mendoza Quispe",
            cupo_maximo=35,
            estado="Programado",
        ),
        Evento(
            codigo="EVT-2026-003",
            titulo="Seminario de Diseño UX/UI y Accesibilidad Web",
            descripcion=(
                "Principios de usabilidad, sistemas de diseño responsive y "
                "estándares WCAG aplicados a plataformas universitarias."
            ),
            tipo="Seminario",
            modalidad="Virtual",
            fecha_inicio="2026-12-22",
            hora_inicio="18:30",
            ubicacion="Sala Zoom Institucional #04",
            ponente="Lic. Camila Paredes Luna",
            cupo_maximo=120,
            estado="En curso",
        ),
        Evento(
            codigo="EVT-2026-004",
            titulo="Congreso Universitario de Ingeniería de Software e IA",
            descripcion=(
                "Encuentro anual de investigación aplicada, integración de APIs "
                "REST y calidad de software dirigido a estudiantes y docentes."
            ),
            tipo="Congreso",
            modalidad="Presencial",
            fecha_inicio="2027-01-12",
            hora_inicio="09:00",
            ubicacion="Centro de Convenciones Universitario",
            ponente="Dr. Elena Vásquez Cárdenas",
            cupo_maximo=200,
            estado="Programado",
        ),
        Evento(
            codigo="EVT-2026-005",
            titulo="Taller de Integración REST con Axios y Flask",
            descripcion=(
                "Consumo eficiente de servicios REST, manejo centralizado de "
                "errores HTTP y diseño de contratos OpenAPI."
            ),
            tipo="Taller",
            modalidad="Virtual",
            fecha_inicio="2026-11-28",
            hora_inicio="16:00",
            ubicacion="Google Meet — Facultad de Ingeniería",
            ponente="Ing. Miguel Ángel Castro Díaz",
            cupo_maximo=45,
            estado="Finalizado",
        ),
    ]

    participantes = [
        Participante(
            codigo="EST-2026-001",
            nombres="Kevin Douglas",
            apellidos="Vásquez Palma",
            correo="kevin.vasquez@universidad.edu.pe",
            tipo="Estudiante",
            facultad="Ingeniería",
            telefono="987654321",
        ),
        Participante(
            codigo="EST-2026-002",
            nombres="Ana Lucía",
            apellidos="Quispe Mendoza",
            correo="ana.quispe@universidad.edu.pe",
            tipo="Estudiante",
            facultad="Ingeniería",
            telefono="984112233",
        ),
        Participante(
            codigo="EST-2026-003",
            nombres="Carlos Eduardo",
            apellidos="Rojas Paredes",
            correo="carlos.rojas@universidad.edu.pe",
            tipo="Estudiante",
            facultad="Ciencias de la Empresa",
            telefono="981223344",
        ),
        Participante(
            codigo="DOC-2026-001",
            nombres="Jean Pablo",
            apellidos="Suyo Rojas",
            correo="jean.suyo@universidad.edu.pe",
            tipo="Docente",
            facultad="Ingeniería",
            telefono="999111222",
        ),
        Participante(
            codigo="DOC-2026-002",
            nombres="Patricia Elena",
            apellidos="Huamán Torres",
            correo="patricia.huaman@universidad.edu.pe",
            tipo="Docente",
            facultad="Humanidades",
            telefono="998334455",
        ),
    ]

    db.session.add_all(eventos + participantes)
    db.session.flush()

    inscripciones = [
        Inscripcion(
            evento_id=eventos[0].id,
            participante_id=participantes[0].id,
            estado="Inscrito",
            observaciones="Confirmó asistencia presencial.",
        ),
        Inscripcion(
            evento_id=eventos[0].id,
            participante_id=participantes[1].id,
            estado="Inscrito",
            observaciones="Requiere constancia digital.",
        ),
        Inscripcion(
            evento_id=eventos[0].id,
            participante_id=participantes[3].id,
            estado="Asistió",
            observaciones="Docente invitado de la facultad.",
        ),
        Inscripcion(
            evento_id=eventos[1].id,
            participante_id=participantes[0].id,
            estado="Inscrito",
            observaciones="Llevará laptop propia.",
        ),
        Inscripcion(
            evento_id=eventos[1].id,
            participante_id=participantes[2].id,
            estado="Inscrito",
            observaciones="Participación en modalidad virtual.",
        ),
        Inscripcion(
            evento_id=eventos[2].id,
            participante_id=participantes[4].id,
            estado="Asistió",
            observaciones="Conectada a la transmisión institucional.",
        ),
    ]

    db.session.add_all(inscripciones)
    db.session.commit()
