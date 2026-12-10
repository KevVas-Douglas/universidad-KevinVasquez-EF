-- ============================================================================
-- Esquema de base de datos: Plataforma de Eventos Universitarios (PostgreSQL)
-- Evaluación Final (PA4) - Ingeniería Web / Desarrollo de Aplicaciones Web
-- ============================================================================

CREATE TABLE IF NOT EXISTS eventos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    titulo VARCHAR(180) NOT NULL,
    descripcion TEXT NOT NULL,
    tipo VARCHAR(40) NOT NULL CHECK (tipo IN ('Conferencia', 'Taller', 'Seminario', 'Congreso')),
    modalidad VARCHAR(30) NOT NULL CHECK (modalidad IN ('Presencial', 'Virtual', 'Híbrida')),
    fecha_inicio VARCHAR(10) NOT NULL,
    hora_inicio VARCHAR(5) NOT NULL,
    ubicacion VARCHAR(180) NOT NULL,
    ponente VARCHAR(150) NOT NULL,
    cupo_maximo INTEGER NOT NULL CHECK (cupo_maximo >= 1 AND cupo_maximo <= 2000),
    estado VARCHAR(30) NOT NULL DEFAULT 'Programado'
        CHECK (estado IN ('Programado', 'En curso', 'Finalizado', 'Cancelado')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participantes (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('Estudiante', 'Docente')),
    facultad VARCHAR(120) NOT NULL,
    telefono VARCHAR(25),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inscripciones (
    id SERIAL PRIMARY KEY,
    evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
    participante_id INTEGER NOT NULL REFERENCES participantes(id) ON DELETE CASCADE,
    estado VARCHAR(30) NOT NULL DEFAULT 'Inscrito'
        CHECK (estado IN ('Inscrito', 'Asistió', 'Cancelado')),
    observaciones VARCHAR(250),
    fecha_inscripcion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_inscripcion_evento_participante UNIQUE (evento_id, participante_id)
);

CREATE INDEX IF NOT EXISTS idx_eventos_tipo ON eventos (tipo);
CREATE INDEX IF NOT EXISTS idx_eventos_estado ON eventos (estado);
CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos (fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_participantes_tipo ON participantes (tipo);
CREATE INDEX IF NOT EXISTS idx_inscripciones_evento ON inscripciones (evento_id);
CREATE INDEX IF NOT EXISTS idx_inscripciones_participante ON inscripciones (participante_id);
