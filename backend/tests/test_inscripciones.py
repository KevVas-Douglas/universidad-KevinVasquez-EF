"""Pruebas de integración para Inscripciones, cupos y consulta de inscritos."""

from __future__ import annotations


def test_inscripcion_flujo_completo_cupos_y_duplicados(
    client, sample_evento_payload, sample_participante_payload
):
    # Crear evento con cupo máximo = 1
    ev = client.post(
        "/api/v1/eventos",
        json={**sample_evento_payload, "cupo_maximo": 1},
    ).get_json()
    p1 = client.post("/api/v1/participantes", json=sample_participante_payload).get_json()
    p2 = client.post(
        "/api/v1/participantes",
        json={
            **sample_participante_payload,
            "codigo": "DOC-2026-200",
            "nombres": "Marco",
            "apellidos": "Rivas",
            "correo": "marco.rivas@universidad.edu.pe",
            "tipo": "Docente",
        },
    ).get_json()

    # Inscribir p1 -> éxito
    ins1 = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p1["id"], "observaciones": "Confirmado"},
    )
    assert ins1.status_code == 201
    ins1_data = ins1.get_json()
    assert ins1_data["estado"] == "Inscrito"
    assert ins1_data["participante"]["correo"] == p1["correo"]

    # Consultar inscritos del evento
    inscritos = client.get(f"/api/v1/eventos/{ev['id']}/inscritos")
    assert inscritos.status_code == 200
    assert inscritos.get_json()["total"] == 1
    assert inscritos.get_json()["evento"]["cupos_disponibles"] == 0

    # Duplicado -> 409
    dup = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p1["id"]},
    )
    assert dup.status_code == 409

    # Sin cupos disponibles -> 409
    full = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p2["id"]},
    )
    assert full.status_code == 409

    # Marcar asistencia
    patch_asistio = client.patch(
        f"/api/v1/inscripciones/{ins1_data['id']}",
        json={"estado": "Asistió"},
    )
    assert patch_asistio.status_code == 200
    assert patch_asistio.get_json()["estado"] == "Asistió"

    # Cancelar inscripción libera el cupo y permite inscribir a p2
    patch_cancel = client.patch(
        f"/api/v1/inscripciones/{ins1_data['id']}",
        json={"estado": "Cancelado"},
    )
    assert patch_cancel.status_code == 200

    ins2 = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p2["id"]},
    )
    assert ins2.status_code == 201

    # Resumen dashboard refleja datos reales
    resumen = client.get("/api/v1/resumen").get_json()
    assert resumen["kpis"]["total_eventos"] == 1
    assert resumen["kpis"]["total_participantes"] == 2
    assert resumen["kpis"]["total_inscripciones"] == 1


def test_no_permite_inscribir_en_evento_cancelado(
    client, sample_evento_payload, sample_participante_payload
):
    ev = client.post(
        "/api/v1/eventos",
        json={**sample_evento_payload, "estado": "Cancelado"},
    ).get_json()
    p = client.post("/api/v1/participantes", json=sample_participante_payload).get_json()

    res = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p["id"]},
    )
    assert res.status_code == 400


def test_filtrar_y_eliminar_inscripciones_y_validar_cupo_al_actualizar(
    client, sample_evento_payload, sample_participante_payload
):
    ev = client.post(
        "/api/v1/eventos",
        json={**sample_evento_payload, "cupo_maximo": 2},
    ).get_json()
    p1 = client.post("/api/v1/participantes", json=sample_participante_payload).get_json()
    p2 = client.post(
        "/api/v1/participantes",
        json={
            **sample_participante_payload,
            "codigo": "EST-2026-205",
            "nombres": "Diego",
            "apellidos": "Rivas Torres",
            "correo": "otro@universidad.edu.pe",
        },
    ).get_json()

    ins1 = client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p1["id"]},
    ).get_json()
    client.post(
        "/api/v1/inscripciones",
        json={"evento_id": ev["id"], "participante_id": p2["id"]},
    )

    # No permite reducir cupo_maximo por debajo de inscritos activos (2)
    bad_cupo = client.patch(f"/api/v1/eventos/{ev['id']}", json={"cupo_maximo": 1})
    assert bad_cupo.status_code == 400

    # Filtrar inscripciones por evento, estado y texto
    filtered = client.get(
        f"/api/v1/inscripciones?evento_id={ev['id']}&estado=Inscrito&q=Salazar"
    )
    assert filtered.status_code == 200
    assert filtered.get_json()["total"] == 1

    # Parámetro evento_id inválido -> 400
    bad_param = client.get("/api/v1/inscripciones?evento_id=abc")
    assert bad_param.status_code == 400

    # Eliminar inscripción
    del_res = client.delete(f"/api/v1/inscripciones/{ins1['id']}")
    assert del_res.status_code == 200
    assert client.get(f"/api/v1/inscripciones?evento_id={ev['id']}").get_json()["total"] == 1


def test_seed_demo_data_es_idempotente(app):
    from eventos_app.models import Evento, Inscripcion, Participante
    from eventos_app.seed import seed_initial_data

    with app.app_context():
        seed_initial_data()
        seed_initial_data()  # segunda ejecución no duplica registros
        assert Evento.query.count() == 5
        assert Participante.query.count() == 5
        assert Inscripcion.query.count() == 6

