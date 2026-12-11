DROP TRIGGER IF EXISTS trg_after_cancelar_corrida ON corrida;

CREATE OR REPLACE FUNCTION fn_al_cancelar_corrida()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado = 'CANCELADA' AND OLD.estado IS DISTINCT FROM 'CANCELADA' THEN
        UPDATE boleto
        SET estado = 'CANCELADO',
            fecha_cancelacion = CURRENT_TIMESTAMP
        WHERE id_corrida = NEW.id_corrida
          AND estado IN ('EMITIDO', 'CONFIRMADO');

        UPDATE asignacion_conductor
        SET estado_asignacion = 'LIBERADO',
            fecha_liberacion = CURRENT_TIMESTAMP
        WHERE id_corrida = NEW.id_corrida
          AND estado_asignacion = 'ASIGNADA';

        UPDATE asignacion_unidad
        SET estado_asignacion = 'LIBERADO'
        WHERE id_corrida = NEW.id_corrida
          AND estado_asignacion = 'ASIGNADA';

        UPDATE asignacion_anden
        SET estado_ocupacion = 'CANCELADA'
        WHERE id_corrida = NEW.id_corrida
          AND estado_ocupacion IN ('PROGRAMADA', 'OCUPADA');

        UPDATE equipaje
        SET estado = 'DEVOLUCION_PENDIENTE'
        WHERE id_corrida = NEW.id_corrida
          AND estado = 'DOCUMENTADO';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_after_cancelar_corrida
AFTER UPDATE OF estado ON corrida
FOR EACH ROW
EXECUTE FUNCTION fn_al_cancelar_corrida();