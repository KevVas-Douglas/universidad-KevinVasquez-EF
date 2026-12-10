import { Container } from 'react-bootstrap';
import { Route, Routes } from 'react-router-dom';
import { AppNavbar } from './components/layout/AppNavbar';
import { Footer } from './components/layout/Footer';
import { ToastNotifications } from './components/common/ToastNotifications';
import { ToastProvider } from './context/ToastContext';
import { EventosProvider } from './context/EventosContext';
import { DashboardPage } from './pages/DashboardPage';
import { EventosPage } from './pages/EventosPage';
import { EventoDetallePage } from './pages/EventoDetallePage';
import { ParticipantesPage } from './pages/ParticipantesPage';
import { InscripcionesPage } from './pages/InscripcionesPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <ToastProvider>
      <EventosProvider>
        <div className="app-shell">
          <AppNavbar />
          <main className="app-main py-4">
            <Container>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/eventos" element={<EventosPage />} />
                <Route path="/eventos/:id" element={<EventoDetallePage />} />
                <Route path="/participantes" element={<ParticipantesPage />} />
                <Route path="/inscripciones" element={<InscripcionesPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Container>
          </main>
          <Footer />
          <ToastNotifications />
        </div>
      </EventosProvider>
    </ToastProvider>
  );
}

export default App;
