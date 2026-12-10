import { useEffect } from 'react';
import { Alert, Button, Col, ListGroup, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useEventosContext } from '../context/EventosContext';
import { formatFecha, formatFechaHora } from '../utils/formatters';

export function DashboardPage() {
  const { resumen, loading, error, fetchResumen } = useEventosContext();

  useEffect(() => {
    fetchResumen().catch(() => {});
  }, [fetchResumen]);

  return (
    <section>
      <PageHeader
        title="Panel de Gestión de Eventos Universitarios"
        subtitle="Supervisa conferencias, talleres, seminarios, participantes e inscripciones en tiempo real."
        icon="bi-speedometer2"
        actions={
          <>
            <Button as={Link} to="/eventos" className="btn-uni-primary" size="sm">
              <i className="bi bi-calendar-plus me-1" aria-hidden="true" />
              Gestionar eventos
            </Button>
            <Button as={Link} to="/inscripciones" className="btn-uni-accent" size="sm">
              <i className="bi bi-person-check me-1" aria-hidden="true" />
              Ver inscripciones
            </Button>
          </>
        }
      />

      {error && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button size="sm" variant="outline-danger" onClick={() => fetchResumen().catch(() => {})}>
            Reintentar
          </Button>
        </Alert>
      )}

      {loading.resumen && !resumen ? (
        <LoadingSpinner message="Cargando métricas de la plataforma..." />
      ) : resumen ? (
        <>
          <Row className="g-3 mb-4">
            <Col xs={12} sm={6} lg={3}>
              <StatCard
                title="Eventos totales"
                value={resumen.kpis.total_eventos}
                subtitle={`${resumen.kpis.eventos_activos} activos`}
                icon="bi-calendar-event"
                color="primary"
              />
            </Col>
            <Col xs={12} sm={6} lg={3}>
              <StatCard
                title="Participantes"
                value={resumen.kpis.total_participantes}
                subtitle="Estudiantes y docentes"
                icon="bi-people"
                color="success"
              />
            </Col>
            <Col xs={12} sm={6} lg={3}>
              <StatCard
                title="Inscripciones activas"
                value={resumen.kpis.total_inscripciones}
                subtitle="Registros vigentes"
                icon="bi-card-checklist"
                color="info"
              />
            </Col>
            <Col xs={12} sm={6} lg={3}>
              <StatCard
                title="Ocupación global"
                value={`${resumen.kpis.tasa_ocupacion}%`}
                subtitle="Sobre cupos activos"
                icon="bi-bar-chart-line"
                color="warning"
              />
            </Col>
          </Row>

          <Row className="g-4">
            <Col xs={12} lg={7}>
              <div className="uni-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">Próximos eventos académicos</h2>
                  <Link to="/eventos" className="small text-decoration-none fw-semibold">
                    Ver todos →
                  </Link>
                </div>

                {resumen.proximos_eventos?.length > 0 ? (
                  <ListGroup variant="flush">
                    {resumen.proximos_eventos.map((ev) => (
                      <ListGroup.Item
                        key={ev.id}
                        className="px-0 py-3 d-flex flex-column flex-sm-row justify-content-between gap-2"
                      >
                        <div>
                          <div className="d-flex flex-wrap gap-1 mb-1">
                            <StatusBadge value={ev.tipo} />
                            <StatusBadge value={ev.modalidad} />
                            <StatusBadge value={ev.estado} />
                          </div>
                          <Link
                            to={`/eventos/${ev.id}`}
                            className="fw-bold text-decoration-none text-dark d-block"
                          >
                            {ev.titulo}
                          </Link>
                          <div className="small text-muted">
                            {formatFecha(ev.fecha_inicio)} · {ev.hora_inicio} h · {ev.ubicacion}
                          </div>
                        </div>
                        <div className="text-sm-end text-nowrap">
                          <div className="fw-semibold small">
                            {ev.inscritos_count} / {ev.cupo_maximo} inscritos
                          </div>
                          <div className="small text-muted">
                            {ev.cupos_disponibles} cupos libres
                          </div>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <EmptyState
                    icon="bi-calendar-x"
                    title="Sin eventos próximos"
                    description="Registra el primer evento académico desde el módulo de Eventos."
                  />
                )}
              </div>
            </Col>

            <Col xs={12} lg={5}>
              <div className="uni-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">Últimas inscripciones</h2>
                  <Link to="/inscripciones" className="small text-decoration-none fw-semibold">
                    Consultar todas →
                  </Link>
                </div>

                {resumen.ultimas_inscripciones?.length > 0 ? (
                  <ListGroup variant="flush">
                    {resumen.ultimas_inscripciones.map((ins) => (
                      <ListGroup.Item key={ins.id} className="px-0 py-2">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                          <div>
                            <div className="fw-semibold small">
                              {ins.participante?.nombre_completo}
                            </div>
                            <div className="text-muted small">{ins.evento?.titulo}</div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {formatFechaHora(ins.fecha_inscripcion)}
                            </div>
                          </div>
                          <StatusBadge value={ins.estado} />
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <EmptyState
                    icon="bi-person-x"
                    title="Sin inscripciones recientes"
                    description="Aún no se registran inscripciones en los eventos."
                  />
                )}
              </div>
            </Col>
          </Row>
        </>
      ) : null}
    </section>
  );
}
