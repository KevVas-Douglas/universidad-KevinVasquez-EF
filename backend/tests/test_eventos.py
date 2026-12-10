"""Pruebas unitarias y de integración para Eventos y Health/Resumen."""

from __future__ import annotations


def test_health_and_openapi(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"

    root = client.get("/")
    assert root.status_code == 200
    assert "/api/v1/eventos" in root.get_json()["endpoints"]["eventos"]

    openapi = client.get("/api/v1/openapi.json")
    assert openapi.status_code == 200
    assert openapi.get_json()["openapi"] == "3.0.3"


def test_crud_evento_completo(client, sample_evento_payload):
    # Crear
    created = client.post("/api/v1/eventos", json=sample_evento_payload)
    assert created.status_code == 201
    evento = created.get_json()
    assert evento["codigo"] == "EVT-2026-100"
    assert evento["cupos_disponibles"] == 2
    evento_id = evento["id"]

    # Visualizar detalle
    detail = client.get(f"/api/v1/eventos/{evento_id}")
    assert detail.status_code == 200
    assert detail.get_json()["titulo"] == "Taller de React y Testing"
    assert detail.get_json()["inscritos"] == []

    # Buscar y filtrar
    search = client.get("/api/v1/eventos?q=React&tipo=Taller&modalidad=Presencial")
    assert search.status_code == 200
    assert search.get_json()["total"] == 1

    no_match = client.get("/api/v1/eventos?tipo=Congreso")
    assert no_match.status_code == 200
    assert no_match.get_json()["total"] == 0

    # Actualizar (PUT y PATCH)
    updated_payload = {**sample_evento_payload, "titulo": "Taller Avanzado de React", "cupo_maximo": 30}
    put_res = client.put(f"/api/v1/eventos/{evento_id}", json=updated_payload)
    assert put_res.status_code == 200
    assert put_res.get_json()["titulo"] == "Taller Avanzado de React"
    assert put_res.get_json()["cupo_maximo"] == 30

    patch_res = client.patch(f"/api/v1/eventos/{evento_id}", json={"estado": "En curso"})
    assert patch_res.status_code == 200
    assert patch_res.get_json()["estado"] == "En curso"

    # Eliminar
    del_res = client.delete(f"/api/v1/eventos/{evento_id}")
    assert del_res.status_code == 200

    missing = client.get(f"/api/v1/eventos/{evento_id}")
    assert missing.status_code == 404


def test_evento_validaciones_y_codigo_duplicado(client, sample_evento_payload):
    res1 = client.post("/api/v1/eventos", json=sample_evento_payload)
    assert res1.status_code == 201

    # Duplicado
    res_dup = client.post("/api/v1/eventos", json=sample_evento_payload)
    assert res_dup.status_code == 409
    assert res_dup.get_json()["error"] == "ConflictError"

    # Campos inválidos
    bad = client.post(
        "/api/v1/eventos",
        json={"codigo": "A", "tipo": "Invalido", "cupo_maximo": 0},
    )
    assert bad.status_code == 400
    body = bad.get_json()
    assert body["error"] == "ValidationError"
    assert "tipo" in body["details"]
    assert "cupo_maximo" in body["details"]
