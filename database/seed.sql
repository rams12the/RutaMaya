INSERT INTO terminal (nombre, ciudad, estado)
VALUES
    ('Terminal Mérida', 'Mérida', 'Yucatán'),
    ('Terminal Valladolid', 'Valladolid', 'Yucatán'),
    ('Terminal Cancún', 'Cancún', 'Quintana Roo'),
    ('Terminal Playa', 'Playa del Carmen', 'Quintana Roo');

INSERT INTO ruta (nombre)
VALUES
    ('Mérida - Playa del Carmen');

INSERT INTO escala (
    id_ruta,
    id_terminal,
    orden,
    distancia_km,
    tiempo_estimado_minutos
)
VALUES
    (1, 1, 1, 0, 0),
    (1, 2, 2, 160, 120),
    (1, 3, 3, 320, 240),
    (1, 4, 4, 390, 300);

INSERT INTO tipo_servicio (nombre, descripcion)
VALUES
    ('Económico', 'Servicio básico de transporte'),
    ('Primera Clase', 'Servicio con mayor comodidad'),
    ('Ejecutivo', 'Servicio de categoría superior');