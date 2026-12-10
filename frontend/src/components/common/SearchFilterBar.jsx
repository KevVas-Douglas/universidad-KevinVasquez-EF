import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar...',
  filters = [],
  onClear,
  hasActiveFilters = false,
}) {
  return (
    <div className="uni-card p-3 mb-4">
      <Row className="g-2 align-items-end">
        <Col xs={12} md={5} lg={4}>
          <Form.Label htmlFor="search-input" className="small fw-semibold text-muted mb-1">
            Búsqueda
          </Form.Label>
          <InputGroup>
            <InputGroup.Text className="bg-white">
              <i className="bi bi-search text-muted" aria-hidden="true" />
            </InputGroup.Text>
            <Form.Control
              id="search-input"
              type="search"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </InputGroup>
        </Col>

        {filters.map((filter) => (
          <Col xs={12} sm={6} md={true} key={filter.name}>
            <Form.Label
              htmlFor={`filter-${filter.name}`}
              className="small fw-semibold text-muted mb-1"
            >
              {filter.label}
            </Form.Label>
            <Form.Select
              id={`filter-${filter.name}`}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
            >
              <option value="">Todos</option>
              {filter.options.map((opt) => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const label = typeof opt === 'string' ? opt : opt.label;
                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })}
            </Form.Select>
          </Col>
        ))}

        {hasActiveFilters && onClear && (
          <Col xs={12} md="auto">
            <Button variant="outline-secondary" onClick={onClear} className="w-100">
              <i className="bi bi-x-circle me-1" aria-hidden="true" />
              Limpiar
            </Button>
          </Col>
        )}
      </Row>
    </div>
  );
}
