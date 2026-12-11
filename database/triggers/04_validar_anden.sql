CREATE OR REPLACE FUNCTION fn_validar_cupo_anden()
RETURNS TRIGGER AS $$
DECLARE
    v_id_terminal INTEGER;
    v_cupo_max INTEGER;
    v_activo BOOLEAN;
    v_id_ruta INTEGER;
    v_estado_corrida VARCHAR(30);
    v_terminal_en_ruta INTEGER;
    v_ocupados INTEGER;
BEGIN
    SELECT id_terminal, cupo_maximo, activo
    INTO v_id_terminal, v_cupo_max, v_activo
    FROM anden
    WHERE id_anden = NEW.id_anden
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El andén % no existe.', NEW.id_anden;
    END IF;

    IF v_activo IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'El andén % no se encuentra activo.', NEW.id_anden;
    END IF;

    SELECT id_ruta, estado
    INTO v_id_ruta, v_estado_corrida
    FROM corrida
    WHERE id_corrida = NEW.id_corrida;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La corrida % no existe.', NEW.id_corrida;
    END IF;

    IF v_estado_corrida IN ('CANCELADA', 'FINALIZADA') THEN
        RAISE EXCEPTION 'No se puede asignar andén a una corrida en estado %.', v_estado_corrida;
    END IF;

    SELECT COUNT(*)
    INTO v_terminal_en_ruta
    FROM escala
    WHERE id_ruta = v_id_ruta
      AND id_terminal = v_id_terminal;

    IF v_terminal_en_ruta = 0 THEN
        RAISE EXCEPTION 'El andén % pertenece a una terminal que no forma parte de la ruta de la corrida %.',
            NEW.id_anden, NEW.id_corrida;
    END IF;

    SELECT COUNT(*)
    INTO v_ocupados
    FROM asignacion_anden aa
    WHERE aa.id_anden = NEW.id_anden
      AND aa.estado_ocupacion IN ('PROGRAMADA', 'OCUPADA')
      AND aa.id_asignacion_anden <> COALESCE(NEW.id_asignacion_anden, -1)
      AND NEW.hora_inicio_prog < aa.hora_fin_prog
      AND NEW.hora_fin_prog > aa.hora_inicio_prog;

    IF v_ocupados >= v_cupo_max THEN
        RAISE EXCEPTION 'Cupo máximo (%) alcanzado para el andén % en el horario solicitado.',
            v_cupo_max, NEW.id_anden;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_before_asignar_anden
BEFORE INSERT OR UPDATE OF id_anden, id_corrida, hora_inicio_prog, hora_fin_prog, estado_ocupacion ON asignacion_anden
FOR EACH ROW
WHEN (NEW.estado_ocupacion IN ('PROGRAMADA', 'OCUPADA'))
EXECUTE FUNCTION fn_validar_cupo_anden();