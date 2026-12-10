import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { eventosApi } from '../api/eventosApi';
import { participantesApi } from '../api/participantesApi';
import { inscripcionesApi } from '../api/inscripcionesApi';
import { extractApiError } from '../utils/formatters';

const EventosContext = createContext(null);

export function EventosProvider({ children }) {
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState({
    resumen: false,
    eventos: false,
    participantes: false,
    inscripciones: false,
  });
  const [error, setError] = useState(null);

  const setLoadingFlag = useCallback((key, value) => {
    setLoading((prev) => ({ ...prev, [key]: value }));
  }, []);

  const fetchResumen = useCallback(async () => {
    setLoadingFlag('resumen', true);
    setError(null);
    try {
      const data = await eventosApi.getResumen();
      setResumen(data);
      return data;
    } catch (err) {
      const msg = extractApiError(err);
      setError(msg);
      throw err;
    } finally {
      setLoadingFlag('resumen', false);
    }
  }, [setLoadingFlag]);

  const fetchEventos = useCallback(
    async (filters = {}) => {
      setLoadingFlag('eventos', true);
      setError(null);
      try {
        const data = await eventosApi.list(filters);
        setEventos(data.items || []);
        return data.items || [];
      } catch (err) {
        const msg = extractApiError(err);
        setError(msg);
        throw err;
      } finally {
        setLoadingFlag('eventos', false);
      }
    },
    [setLoadingFlag]
  );

  const fetchParticipantes = useCallback(
    async (filters = {}) => {
      setLoadingFlag('participantes', true);
      setError(null);
      try {
        const data = await participantesApi.list(filters);
        setParticipantes(data.items || []);
        return data.items || [];
      } catch (err) {
        const msg = extractApiError(err);
        setError(msg);
        throw err;
      } finally {
        setLoadingFlag('participantes', false);
      }
    },
    [setLoadingFlag]
  );

  const fetchInscripciones = useCallback(
    async (filters = {}) => {
      setLoadingFlag('inscripciones', true);
      setError(null);
      try {
        const data = await inscripcionesApi.list(filters);
        setInscripciones(data.items || []);
        return data.items || [];
      } catch (err) {
        const msg = extractApiError(err);
        setError(msg);
        throw err;
      } finally {
        setLoadingFlag('inscripciones', false);
      }
    },
    [setLoadingFlag]
  );

  const crearEvento = useCallback(async (payload) => {
    const created = await eventosApi.create(payload);
    setEventos((prev) => [created, ...prev]);
    return created;
  }, []);

  const actualizarEvento = useCallback(async (id, payload) => {
    const updated = await eventosApi.update(id, payload);
    setEventos((prev) => prev.map((ev) => (ev.id === id ? updated : ev)));
    return updated;
  }, []);

  const eliminarEvento = useCallback(async (id) => {
    await eventosApi.remove(id);
    setEventos((prev) => prev.filter((ev) => ev.id !== id));
  }, []);

  const crearParticipante = useCallback(async (payload) => {
    const created = await participantesApi.create(payload);
    setParticipantes((prev) => [created, ...prev]);
    return created;
  }, []);

  const actualizarParticipante = useCallback(async (id, payload) => {
    const updated = await participantesApi.update(id, payload);
    setParticipantes((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  }, []);

  const eliminarParticipante = useCallback(async (id) => {
    await participantesApi.remove(id);
    setParticipantes((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const crearInscripcion = useCallback(async (payload) => {
    const created = await inscripcionesApi.create(payload);
    setInscripciones((prev) => [created, ...prev]);
    return created;
  }, []);

  const actualizarEstadoInscripcion = useCallback(async (id, estado) => {
    const updated = await inscripcionesApi.update(id, { estado });
    setInscripciones((prev) => prev.map((ins) => (ins.id === id ? updated : ins)));
    return updated;
  }, []);

  const eliminarInscripcion = useCallback(async (id) => {
    await inscripcionesApi.remove(id);
    setInscripciones((prev) => prev.filter((ins) => ins.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      eventos,
      participantes,
      inscripciones,
      resumen,
      loading,
      error,
      fetchResumen,
      fetchEventos,
      fetchParticipantes,
      fetchInscripciones,
      crearEvento,
      actualizarEvento,
      eliminarEvento,
      crearParticipante,
      actualizarParticipante,
      eliminarParticipante,
      crearInscripcion,
      actualizarEstadoInscripcion,
      eliminarInscripcion,
    }),
    [
      eventos,
      participantes,
      inscripciones,
      resumen,
      loading,
      error,
      fetchResumen,
      fetchEventos,
      fetchParticipantes,
      fetchInscripciones,
      crearEvento,
      actualizarEvento,
      eliminarEvento,
      crearParticipante,
      actualizarParticipante,
      eliminarParticipante,
      crearInscripcion,
      actualizarEstadoInscripcion,
      eliminarInscripcion,
    ]
  );

  return (
    <EventosContext.Provider value={value}>{children}</EventosContext.Provider>
  );
}

export function useEventosContext() {
  const ctx = useContext(EventosContext);
  if (!ctx) {
    throw new Error('useEventosContext debe utilizarse dentro de EventosProvider.');
  }
  return ctx;
}
