import { Container } from 'react-bootstrap';

export function Footer() {
  return (
    <footer className="uni-footer py-3 mt-5">
      <Container className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
        <span>
          <strong>UniEventos</strong> — Plataforma de Gestión de Eventos Universitarios
        </span>
        <span className="small">React + Bootstrap 5 + Axios + Flask REST API</span>
      </Container>
    </footer>
  );
}
