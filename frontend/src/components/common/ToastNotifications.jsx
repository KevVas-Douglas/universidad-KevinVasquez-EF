import { Toast, ToastContainer } from 'react-bootstrap';
import { useToast } from '../../context/ToastContext';

export function ToastNotifications() {
  const { toasts, removeToast } = useToast();

  return (
    <ToastContainer
      position="bottom-end"
      className="p-3 position-fixed"
      style={{ zIndex: 1080 }}
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          bg={toast.variant}
          onClose={() => removeToast(toast.id)}
          delay={4000}
          autohide
        >
          <Toast.Header closeButton>
            <strong className="me-auto">{toast.title}</strong>
          </Toast.Header>
          <Toast.Body
            className={
              toast.variant === 'warning' || toast.variant === 'info'
                ? 'text-dark'
                : 'text-white'
            }
          >
            {toast.message}
          </Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
}
