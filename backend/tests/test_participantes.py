"""Pruebas unitarias y de integración para Participantes."""

from __future__ import annotations


def test_crud_participante(client, sample_participante_payload):
    created = client.post("/api/v1/participantes", json=sample_participante_payload)
    assert created.status_code == 201
    part = created.get_json()
    assert part["nombre_completo"] == "Lucía Fernanda Salazar Gómez"
    assert part["correo"] == "lucia.salazar@universidad.edu.pe"
    part_id = part["id"]

    # Listar y filtrar
    listed = client.get("/api/v1/participantes?q=Salazar&tipo=Estudiante")
    assert listed.status_code == 200
    assert listed.get_json()["total"] == 1

    # Actualizar
    patched = client.patch(
        f"/api/v1/participantes/{part_id}",
        json={"tipo": "Docente", "facultad": "Ciencias de la Computación"},
    )
    assert patched.status_code == 200
    assert patched.get_json()["tipo"] == "Docente"

    # Eliminar
    deleted = client.delete(f"/api/v1/participantes/{part_id}")
    assert deleted.status_code == 200
    assert client.get(f"/api/v1/participantes/{part_id}").status_code == 404


def test_participante_duplicados_y_validacion(client, sample_participante_payload):
    assert client.post("/api/v1/participantes", json=sample_participante_payload).status_code == 201

    # Correo duplicado con diferente código
    dup_mail = {**sample_participante_payload, "codigo": "EST-2026-101"}
    res_mail = client.post("/api/v1/participantes", json=dup_mail)
    assert res_mail.status_code == 409

    # Correo inválido
    bad_mail = {
        **sample_participante_payload,
        "codigo": "EST-2026-102",
        "correo": "correo-invalido",
    }
    res_bad = client.post("/api/v1/participantes", json=bad_mail)
    assert res_bad.status_code == 400
    assert "correo" in res_bad.get_json()["details"]
