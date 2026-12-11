CREATE OR REPLACE FUNCTION fn_validar_asignacion_conductor()
RETURNS TRIGGER AS $$
DECLARE
    v_activo BOOLEAN;
    v_tipo_licencia VARCHAR(20);
    v_licencia_vigente DATE;
    v_fecha_salida TIMESTAMP;
    v_fecha_llegada TIMESTAMP;
    v_estado_corrida VARCHAR(30);
    v_tipo_licencia_bus VARCHAR(20);
    v_traslape INTEGER;
    v_descanso_insuficiente INTEGER;
BEGIN
    SELECT activo, tipo_licencia, fecha_vencimiento_licencia
    INTO v_activo, v_tipo_licencia, v_licencia_vigente
    FROM conductor
    WHERE id_conductor = NEW.id_conductor;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El conductor % no existe.', NEW.id_conductor;
    END IF;

    IF v_activo IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'El conductor % no se encuentra activo.', NEW.id_conductor;
    END IF;

    SELECT fecha_hora_salida_prog, fecha_hora_llegada_prog, estado
    INTO v_fecha_salida, v_fecha_llegada, v_estado_corrida
    FROM corrida
    WHERE id_corrida = NEW.id_corrida;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La corrida % no existe.', NEW.id_corrida;
    END IF;

    IF v_estado_corrida IN ('CANCELADA', 'FINALIZADA') THEN
        RAISE EXCEPTION 'No se puede asignar conductor a una corrida en estado %.', v_estado_corrida;
    END IF;

    IF v_licencia_vigente IS NULL OR v_licencia_vigente < v_fecha_llegada::DATE THEN
        RAISE EXCEPTION 'El conductor % no cuenta con licencia vigente para la fecha de la corrida %.',
            NEW.id_conductor, NEW.id_corrida;
    END IF;

    SELECT b.tipo_licencia_requerida
    INTO v_tipo_licencia_bus
    FROM asignacion_unidad au
    JOIN autobus b ON b.id_autobus = au.id_autobus
    WHERE au.id_corrida = NEW.id_corrida
      AND au.estado_asignacion = 'ASIGNADA'
    LIMIT 1;

    IF v_tipo_licencia_bus IS NOT NULL AND v_tipo_licencia <> v_tipo_licencia_bus THEN
        RAISE EXCEPTION 'El conductor % tiene licencia tipo % y el autobús asignado requiere tipo %.',
            NEW.id_conductor, v_tipo_licencia, v_tipo_licencia_bus;
    END IF;

    SELECT COUNT(*)
    INTO v_traslape
    FROM asignacion_conductor ac
    JOIN corrida c ON c.id_corrida = ac.id_corrida
    WHERE ac.id_conductor = NEW.id_conductor
      AND ac.estado_asignacion = 'ASIGNADA'
      AND c.estado <> 'CANCELADA'
      AND c.id_corrida <> NEW.id_corrida
      AND ac.id_asignacion_conductor <> COALESCE(NEW.id_asignacion_conductor, -1)
      AND v_fecha_salida < c.fecha_hora_llegada_prog
      AND v_fecha_llegada > c.fecha_hora_salida_prog;

    IF v_traslape > 0 THEN
        RAISE EXCEPTION 'El conductor % ya tiene una corrida asignada en horario traslapado.',
            NEW.id_conductor;
    END IF;

    SELECT COUNT(*)
    INTO v_descanso_insuficiente
    FROM asignacion_conductor ac
    JOIN corrida c ON c.id_corrida = ac.id_corrida
    WHERE ac.id_conductor = NEW.id_conductor
      AND ac.estado_asignacion = 'ASIGNADA'
      AND c.estado <> 'CANCELADA'
      AND c.id_corrida <> NEW.id_corrida
      AND ac.id_asignacion_conductor <> COALESCE(NEW.id_asignacion_conductor, -1)
      AND (
          (c.fecha_hora_llegada_prog <= v_fecha_salida
           AND EXTRACT(EPOCH FROM (v_fecha_salida - c.fecha_hora_llegada_prog)) / 3600.0 < 8)
          OR
          (c.fecha_hora_salida_prog >= v_fecha_llegada
           AND EXTRACT(EPOCH FROM (c.fecha_hora_salida_prog - v_fecha_llegada)) / 3600.0 < 8)
      );

    IF v_descanso_insuficiente > 0 THEN
        RAISE EXCEPTION 'El conductor % no cumple el mínimo de 8 horas de descanso entre corridas.',
            NEW.id_conductor;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_before_asignar_conductor
BEFORE INSERT OR UPDATE OF id_conductor, id_corrida, estado_asignacion ON asignacion_conductor
FOR EACH ROW
WHEN (NEW.estado_asignacion = 'ASIGNADA')
EXECUTE FUNCTION fn_validar_asignacion_conductor();