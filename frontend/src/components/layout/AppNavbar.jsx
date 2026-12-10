import { Container, Nav, Navbar } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

export function AppNavbar() {
  return (
    <Navbar expand="lg" variant="dark" className="uni-navbar sticky-top py-2">
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="d-flex align-items-center gap-2 fw-bold">
          <i className="bi bi-mortarboard-fill fs-4 text-info" aria-hidden="true" />
          <span>UniEventos</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar-nav" aria-label="Abrir navegación" />
        <Navbar.Collapse id="main-navbar-nav">
          <Nav className="ms-auto gap-1">
            <Nav.Link as={NavLink} to="/" end>
              <i className="bi bi-speedometer2 me-1" aria-hidden="true" />
              Inicio
            </Nav.Link>
            <Nav.Link as={NavLink} to="/eventos">
              <i className="bi bi-calendar-event me-1" aria-hidden="true" />
              Eventos
            </Nav.Link>
            <Nav.Link as={NavLink} to="/participantes">
              <i className="bi bi-people me-1" aria-hidden="true" />
              Participantes
            </Nav.Link>
            <Nav.Link as={NavLink} to="/inscripciones">
              <i className="bi bi-card-checklist me-1" aria-hidden="true" />
              Inscripciones
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
