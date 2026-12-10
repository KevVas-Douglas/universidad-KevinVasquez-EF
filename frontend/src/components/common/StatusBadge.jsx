import { Badge } from 'react-bootstrap';
import { BADGE_VARIANT_MAP } from '../../utils/constants';

export function StatusBadge({ value, className = '' }) {
  const mapped = BADGE_VARIANT_MAP[value] || 'secondary';
  const isTeal = mapped === 'teal';
  const isLightText = mapped === 'warning' || mapped === 'info';

  return (
    <Badge
      bg={isTeal ? undefined : mapped}
      text={isLightText ? 'dark' : undefined}
      style={isTeal ? { backgroundColor: '#0d9488', color: '#ffffff' } : undefined}
      className={`fw-semibold px-2 py-1 ${className}`.trim()}
    >
      {value}
    </Badge>
  );
}
