import { AppDataSource } from "../config/data-source";
import { Terminal } from "../entity/Terminal";
import { Ruta } from "../entity/Ruta";
import { Escala } from "../entity/Escala";
import { Corrida } from "../entity/Corrida";
import { Pasajero } from "../entity/Pasajero";
import { Boleto } from "../entity/Boleto";
import { HistorialBoleto } from "../entity/HistorialBoleto";
import { AsignacionUnidad } from "../entity/AsignacionUnidad";
import { AppError } from "../middlewares/AppError";

function validarId(valor: number, nombre: string) {
    if (!Number.isInteger(valor) || valor <= 0) {
        throw new AppError(`El id de ${nombre} debe ser un número entero.`);
    }
}

export async function listarTerminales() {
    return AppDataSource.getRepository(Terminal).find({ order: { id_terminal: "ASC" } });
}

export async function listarRutas() {
    return AppDataSource.getRepository(Ruta).find({ order: { id_ruta: "ASC" } });
}

export async function listarEscalas(id_ruta: number) {
    validarId(id_ruta, "la ruta");

    const ruta = await AppDataSource.getRepository(Ruta).findOneBy({ id_ruta });

    if (!ruta) {
        throw new AppError("La ruta no existe.", 404);
    }

    return AppDataSource.getRepository(Escala).find({
        where: { id_ruta },
        relations: { terminal: true },
        order: { orden: "ASC" }
    });
}

export async function listarCorridas() {
    return AppDataSource.getRepository(Corrida).find({
        relations: { ruta: true, tipo_servicio: true },
        order: { fecha_hora_salida_prog: "ASC" }
    });
}

export async function obtenerCorrida(id_corrida: number) {
    validarId(id_corrida, "la corrida");

    const corrida = await AppDataSource.getRepository(Corrida).findOne({
        where: { id_corrida },
        relations: { ruta: true, tipo_servicio: true, itinerario: { escala: { terminal: true } } },
        order: { itinerario: { id_itinerario: "ASC" } }
    });

    if (!corrida) {
        throw new AppError("La corrida no existe.", 404);
    }

    return corrida;
}

export async function listarAsientos(id_corrida: number, origen: number, destino: number, idAutobus?: number) {
    validarId(id_corrida, "la corrida");

    if (!Number.isInteger(origen) || !Number.isInteger(destino) || destino <= origen) {
        throw new AppError("Debe enviar origen y destino válidos, por ejemplo ?origen=1&destino=3.");
    }

    const corrida = await AppDataSource.getRepository(Corrida).findOneBy({ id_corrida });

    if (!corrida) {
        throw new AppError("La corrida no existe.", 404);
    }

    const asignacion = await AppDataSource.getRepository(AsignacionUnidad).findOneBy({
        id_corrida,
        estado_asignacion: "ASIGNADA"
    });

    const id_autobus = asignacion?.id_autobus ?? idAutobus;

    if (!id_autobus) {
        throw new AppError("La corrida no tiene autobús asignado. Envíe id_autobus en la consulta.");
    }

    const asientos = await AppDataSource.query(
        `SELECT a.id_asiento, a.numero,
            NOT EXISTS (
                SELECT 1 FROM boleto b
                WHERE b.id_corrida = $1
                  AND b.id_asiento = a.id_asiento
                  AND b.estado IN ('EMITIDO', 'CONFIRMADO')
                  AND $2 < b.orden_escala_destino
                  AND $3 > b.orden_escala_origen
            ) AS disponible
        FROM asiento a
        WHERE a.id_autobus = $4 AND a.activo = TRUE
        ORDER BY a.numero`,
        [id_corrida, origen, destino, id_autobus]
    );

    return {
        id_corrida,
        id_autobus,
        orden_escala_origen: origen,
        orden_escala_destino: destino,
        asientos
    };
}

export async function listarPasajeros() {
    return AppDataSource.getRepository(Pasajero).find({ order: { id_pasajero: "ASC" } });
}

export async function listarBoletos(id_corrida?: number) {
    return AppDataSource.getRepository(Boleto).find({
        where: id_corrida ? { id_corrida } : {},
        relations: { pasajero: true, asiento: true },
        order: { id_boleto: "ASC" }
    });
}

export async function obtenerBoleto(id_boleto: number) {
    validarId(id_boleto, "el boleto");

    const boleto = await AppDataSource.getRepository(Boleto).findOne({
        where: { id_boleto },
        relations: { pasajero: true, corrida: true, asiento: true, tarifa: true, descuento: true, pagos: true }
    });

    if (!boleto) {
        throw new AppError("El boleto no existe.", 404);
    }

    const historial = await AppDataSource.getRepository(HistorialBoleto).find({
        where: { id_boleto },
        order: { fecha_cambio: "ASC" }
    });

    return { ...boleto, historial };
}