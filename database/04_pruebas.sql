SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

SELECT COUNT(*) AS total_tablas
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE';

SELECT * FROM terminal;

SELECT * FROM ruta;

SELECT * FROM escala;

SELECT * FROM tipo_servicio;

SELECT * FROM autobus;

SELECT * FROM asiento;

SELECT * FROM conductor;

SELECT * FROM anden;

SELECT * FROM pasajero;

SELECT * FROM tarifa;

SELECT * FROM descuento;

SELECT
    r.id_ruta,
    r.nombre AS ruta,
    e.orden,
    t.nombre AS terminal,
    e.distancia_km,
    e.tiempo_estimado_minutos
FROM ruta r
INNER JOIN escala e
    ON r.id_ruta = e.id_ruta
INNER JOIN terminal t
    ON e.id_terminal = t.id_terminal
ORDER BY r.id_ruta, e.orden;

SELECT
    a.id_autobus,
    a.numero_economico,
    a.modelo,
    a.estado,
    COUNT(s.id_asiento) AS total_asientos
FROM autobus a
LEFT JOIN asiento s
    ON a.id_autobus = s.id_autobus
GROUP BY
    a.id_autobus,
    a.numero_economico,
    a.modelo,
    a.estado
ORDER BY a.id_autobus;

SELECT
    id_conductor,
    nombre,
    apellidos,
    numero_licencia,
    tipo_licencia,
    fecha_vencimiento_licencia,
    CASE
        WHEN fecha_vencimiento_licencia >= CURRENT_DATE
        THEN 'VIGENTE'
        ELSE 'VENCIDA'
    END AS estado_licencia
FROM conductor;

SELECT
    t.nombre AS terminal,
    a.id_anden,
    a.numero,
    a.tipo,
    a.cupo_maximo,
    a.activo
FROM anden a
INNER JOIN terminal t
    ON a.id_terminal = t.id_terminal
ORDER BY t.id_terminal, a.numero;

SELECT
    t.id_tarifa,
    r.nombre AS ruta,
    origen.ciudad AS origen,
    destino.ciudad AS destino,
    ts.nombre AS servicio,
    t.precio
FROM tarifa t
INNER JOIN ruta r
    ON t.id_ruta = r.id_ruta
INNER JOIN escala eo
    ON eo.id_ruta = t.id_ruta
    AND eo.orden = t.orden_escala_origen
INNER JOIN escala ed
    ON ed.id_ruta = t.id_ruta
    AND ed.orden = t.orden_escala_destino
INNER JOIN terminal origen
    ON origen.id_terminal = eo.id_terminal
INNER JOIN terminal destino
    ON destino.id_terminal = ed.id_terminal
INNER JOIN tipo_servicio ts
    ON ts.id_tipo_servicio = t.id_tipo_servicio
ORDER BY t.id_tarifa;

BEGIN;

DO $$
BEGIN
    BEGIN
        INSERT INTO corrida (
            id_ruta,
            id_tipo_servicio,
            fecha_hora_salida_prog,
            fecha_hora_llegada_prog
        )
        VALUES (
            1,
            1,
            CURRENT_TIMESTAMP + INTERVAL '2 hours',
            CURRENT_TIMESTAMP
        );

        RAISE EXCEPTION 'Prueba fallida: horario incorrecto permitido';

    EXCEPTION
        WHEN check_violation THEN
            RAISE NOTICE 'Prueba correcta: horario incorrecto rechazado';
    END;

    BEGIN
        INSERT INTO asiento (
            id_autobus,
            numero
        )
        VALUES (1, 1);

        RAISE EXCEPTION 'Prueba fallida: asiento duplicado permitido';

    EXCEPTION
        WHEN unique_violation THEN
            RAISE NOTICE 'Prueba correcta: asiento duplicado rechazado';
    END;

    BEGIN
        INSERT INTO anden (
            id_terminal,
            numero,
            tipo,
            cupo_maximo
        )
        VALUES (
            1,
            99,
            'ABORDAJE',
            0
        );

        RAISE EXCEPTION 'Prueba fallida: capacidad incorrecta permitida';

    EXCEPTION
        WHEN check_violation THEN
            RAISE NOTICE 'Prueba correcta: capacidad incorrecta rechazada';
    END;

    BEGIN
        INSERT INTO anden (
            id_terminal,
            numero,
            tipo,
            cupo_maximo
        )
        VALUES (
            -1,
            99,
            'ABORDAJE',
            2
        );

        RAISE EXCEPTION 'Prueba fallida: terminal inexistente permitida';

    EXCEPTION
        WHEN foreign_key_violation THEN
            RAISE NOTICE 'Prueba correcta: terminal inexistente rechazada';
    END;
END;
$$;

ROLLBACK;

SELECT
    trigger_name,
    event_object_table AS tabla,
    action_timing AS momento,
    event_manipulation AS evento
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY trigger_name, event_manipulation;

SELECT COUNT(DISTINCT trigger_name) AS total_triggers
FROM information_schema.triggers
WHERE trigger_schema = 'public';