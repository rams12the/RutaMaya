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

INSERT INTO autobus (numero_economico,placa,
    modelo,tipo_licencia_requerida,estado)
VALUES
    ('RM-001', 'RM001', 'Mercedes-Benz', 'A', 'DISPONIBLE'),
    ('RM-002', 'RM002', 'Volvo', 'A', 'DISPONIBLE'),
    ('RM-003', 'RM003', 'Scania', 'A', 'MANTENIMIENTO');

INSERT INTO asiento (id_autobus, numero)
SELECT id_autobus, numero
FROM autobus
CROSS JOIN generate_series(1, 32) AS serie(numero)
WHERE numero_economico = 'RM-001';

INSERT INTO asiento (id_autobus, numero)
SELECT id_autobus, numero
FROM autobus
CROSS JOIN generate_series(1, 40) AS serie(numero)
WHERE numero_economico = 'RM-002';

INSERT INTO asiento (id_autobus, numero)
SELECT id_autobus, numero
FROM autobus
CROSS JOIN generate_series(1, 40) AS serie(numero)
WHERE numero_economico = 'RM-003';

INSERT INTO conductor (nombre,apellidos,numero_licencia,
    tipo_licencia,fecha_vencimiento_licencia
)
VALUES
    ('Carlos', 'Ramírez López', 'LIC-001', 'A', '2035-12-31'),
    ('Miguel', 'García Pérez', 'LIC-002', 'A', '2035-06-30'),
    ('Jorge', 'Martínez Ruiz', 'LIC-003', 'A', '2035-08-15'),
    ('Luis', 'Hernández Díaz', 'LIC-004', 'A', '2020-01-01'),
    ('Pedro', 'Sánchez Torres', 'LIC-005', 'B', '2035-10-20');

INSERT INTO anden (
    id_terminal,
    numero,
    tipo,
    cupo_maximo
)
VALUES
    (1, 1, 'ABORDAJE', 2),
    (1, 2, 'ABORDAJE', 1),
    (1, 3, 'DESCENSO', 2),
    (2, 1, 'ESCALA', 1),
    (2, 2, 'ESCALA', 2),
    (3, 1, 'ABORDAJE', 2),
    (3, 2, 'DESCENSO', 1),
    (3, 3, 'ESCALA', 2),
    (4, 1, 'DESCENSO', 2),
    (4, 2, 'ABORDAJE', 1);


INSERT INTO pasajero (
    nombre,
    apellidos,
    fecha_nacimiento,
    telefono,
    correo
)
VALUES
    ('Daniel', 'López García', '2004-05-15', '9990000001', 'daniel@example.com'),
    ('María', 'Pérez Sánchez', '1995-08-20', '9990000002', 'maria@example.com'),
    ('Roberto', 'Martínez Díaz', '1955-03-10', '9990000003', 'roberto@example.com'),
    ('Andrea', 'Ramírez Torres', '2015-11-12', '9990000004', 'andrea@example.com'),
    ('Fernando', 'Gómez Ruiz', '1998-07-25', '9990000005', 'fernando@example.com');


INSERT INTO tarifa (
    id_ruta,
    id_tipo_servicio,
    orden_escala_origen,
    orden_escala_destino,
    precio
)
VALUES
    (1, 1, 1, 2, 150.00),
    (1, 1, 1, 3, 300.00),
    (1, 1, 1, 4, 400.00),
    (1, 1, 2, 3, 180.00),
    (1, 1, 2, 4, 280.00),
    (1, 1, 3, 4, 120.00),

    (1, 2, 1, 2, 200.00),
    (1, 2, 1, 3, 400.00),
    (1, 2, 1, 4, 500.00),
    (1, 2, 2, 3, 230.00),
    (1, 2, 2, 4, 350.00),
    (1, 2, 3, 4, 150.00),

    (1, 3, 1, 2, 250.00),
    (1, 3, 1, 3, 480.00),
    (1, 3, 1, 4, 600.00),
    (1, 3, 2, 3, 280.00),
    (1, 3, 2, 4, 420.00),
    (1, 3, 3, 4, 180.00);

INSERT INTO descuento (
    nombre,
    descripcion,
    porcentaje
)
VALUES
    ('ESTUDIANTE', 'Descuento para estudiantes acreditados', 25.00),
    ('INAPAM', 'Descuento para personas acreditadas', 50.00),
    ('MENOR', 'Descuento para menores de edad', 30.00),
    ('VIAJE_REDONDO', 'Descuento por compra de ida y vuelta', 10.00);