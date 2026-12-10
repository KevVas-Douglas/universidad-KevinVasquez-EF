import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((message, variant = 'success', title = null) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const defaultTitle =
      variant === 'danger'
        ? 'Error'
        : variant === 'warning'
        ? 'Atención'
        : 'Operación exitosa';

    setToasts((prev) => [
      ...prev,
      { id, message, variant, title: title || defaultTitle },
    ]);
  }, []);

  const value = useMemo(
    () => ({ toasts, addToast, removeToast }),
    [toasts, addToast, removeToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast debe utilizarse dentro de un ToastProvider.');
  }
  return ctx;
}
