CREATE OR REPLACE FUNCTION fn_auditar_y_validar_equipaje()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado = 'ENTREGADO' AND (NEW.validado_por_talon IS DISTINCT FROM TRUE OR NEW.fecha_entrega IS NULL) THEN
        RAISE EXCEPTION 'Para marcar el equipaje % como ENTREGADO debe validarse el talón y registrar fecha_entrega.',
            NEW.id_equipaje;
    END IF;

    IF NEW.estado IS DISTINCT FROM OLD.estado THEN
        INSERT INTO historial_equipaje (
            id_equipaje,
            estado_anterior,
            estado_nuevo,
            fecha_cambio,
            observacion
        )
        VALUES (
            NEW.id_equipaje,
            OLD.estado,
            NEW.estado,
            CURRENT_TIMESTAMP,
            COALESCE(NEW.observacion_estado, 'Cambio de estado automático por trigger')
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_after_update_equipaje
AFTER UPDATE OF estado, validado_por_talon, fecha_entrega ON equipaje
FOR EACH ROW
EXECUTE FUNCTION fn_auditar_y_validar_equipaje();