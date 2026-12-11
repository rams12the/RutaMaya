import { AppDataSource } from "../config/data-source";
import { Equipaje } from "../entity/Equipaje";
import { HistorialEquipaje } from "../entity/HistorialEquipaje";
import { Boleto } from "../entity/Boleto";
import { AppError } from "../middlewares/AppError";

const ESTADOS_EQUIPAJE = [
    "DOCUMENTADO",
    "EN_TRANSITO",
    "DESCARGADO",
    "ENTREGADO",
    "DEVOLUCION_PENDIENTE"
];

const TRANSICIONES_VALIDAS: Record<string, string[]> = {
    DOCUMENTADO: ["EN_TRANSITO", "DEVOLUCION_PENDIENTE"],
    EN_TRANSITO: ["DESCARGADO", "DEVOLUCION_PENDIENTE"],
    DESCARGADO: ["ENTREGADO", "DEVOLUCION_PENDIENTE"],
    DEVOLUCION_PENDIENTE: ["ENTREGADO"],
    ENTREGADO: []
};

interface DatosRegistroEquipaje {
    codigo_talon?: string;
    descripcion?: string;
    peso?: number;
}

interface DatosCambioEstado {
    estado?: string;
    codigo_talon?: string;
    validado_por_talon?: boolean;
    observacion?: string;
}

export async function listarEquipajes(id_corrida?: number, id_boleto?: number) {
    const where: Record<string, number> = {};
    if (id_corrida) where.id_corrida = id_corrida;
    if (id_boleto) where.id_boleto = id_boleto;

    return AppDataSource.getRepository(Equipaje).find({
        where,
        relations: { boleto: { pasajero: true }, corrida: true },
        order: { id_equipaje: "ASC" }
    });
}

export async function obtenerEquipaje(id_equipaje: number) {
    if (!Number.isInteger(id_equipaje) || id_equipaje <= 0) {
        throw new AppError("El id del equipaje debe ser un número entero.");
    }

    const equipaje = await AppDataSource.getRepository(Equipaje).findOne({
        where: { id_equipaje },
        relations: { boleto: { pasajero: true }, corrida: true }
    });

    if (!equipaje) {
        throw new AppError("El equipaje no existe.", 404);
    }

    const historial = await AppDataSource.getRepository(HistorialEquipaje).find({
        where: { id_equipaje },
        order: { fecha_cambio: "ASC" }
    });

    return { ...equipaje, historial };
}

export async function registrarEquipaje(id_boleto: number, datos: DatosRegistroEquipaje) {
    if (!Number.isInteger(id_boleto) || id_boleto <= 0) {
        throw new AppError("El id del boleto debe ser un número entero.");
    }

    const { codigo_talon, descripcion, peso } = datos;

    if (!codigo_talon || !descripcion || peso === undefined || peso === null) {
        throw new AppError("Los campos codigo_talon, descripcion y peso son obligatorios.");
    }

    const pesoNumerico = Number(peso);

    if (isNaN(pesoNumerico) || pesoNumerico <= 0) {
        throw new AppError("El peso debe ser un número mayor a cero.");
    }

    return AppDataSource.transaction(async (manager) => {
        const boleto = await manager.findOneBy(Boleto, { id_boleto });

        if (!boleto) {
            throw new AppError("El boleto no existe.", 404);
        }

        if (boleto.estado === "CANCELADO") {
            throw new AppError("No se puede documentar equipaje para un boleto cancelado.", 409);
        }

        const equipaje = await manager.save(Equipaje, {
            id_boleto: boleto.id_boleto,
            id_corrida: boleto.id_corrida,
            codigo_talon: codigo_talon.trim(),
            descripcion: descripcion.trim(),
            peso: pesoNumerico.toFixed(2)
        });

        return manager.findOne(Equipaje, {
            where: { id_equipaje: equipaje.id_equipaje },
            relations: { boleto: { pasajero: true }, corrida: true }
        });
    });
}

export async function actualizarEstadoEquipaje(id_equipaje: number, datos: DatosCambioEstado) {
    if (!Number.isInteger(id_equipaje) || id_equipaje <= 0) {
        throw new AppError("El id del equipaje debe ser un número entero.");
    }

    const { estado, codigo_talon, validado_por_talon, observacion } = datos;

    if (!estado) {
        throw new AppError("El campo estado es obligatorio.");
    }

    const estadoNuevo = estado.toUpperCase();

    if (!ESTADOS_EQUIPAJE.includes(estadoNuevo)) {
        throw new AppError("El estado debe ser DOCUMENTADO, EN_TRANSITO, DESCARGADO, ENTREGADO o DEVOLUCION_PENDIENTE.");
    }

    return AppDataSource.transaction(async (manager) => {
        const equipaje = await manager.findOneBy(Equipaje, { id_equipaje });

        if (!equipaje) {
            throw new AppError("El equipaje no existe.", 404);
        }

        if (equipaje.estado === estadoNuevo) {
            throw new AppError(`El equipaje ya se encuentra en estado ${estadoNuevo}.`);
        }

        const permitidos = TRANSICIONES_VALIDAS[equipaje.estado] ?? [];

        if (!permitidos.includes(estadoNuevo)) {
            throw new AppError(`No se permite cambiar el equipaje de ${equipaje.estado} a ${estadoNuevo}.`, 409);
        }

        let talonValidado = equipaje.validado_por_talon;
        let fechaEntrega = equipaje.fecha_entrega;

        if (estadoNuevo === "ENTREGADO") {
            if (codigo_talon !== undefined) {
                if (codigo_talon.trim() !== equipaje.codigo_talon) {
                    throw new AppError("El código de talón proporcionado no coincide con el equipaje.", 409);
                }
                talonValidado = true;
            } else if (validado_por_talon === true) {
                talonValidado = true;
            }

            if (talonValidado) {
                fechaEntrega = new Date();
            }
        }

        await manager.update(
            Equipaje,
            { id_equipaje },
            {
                estado: estadoNuevo,
                validado_por_talon: talonValidado,
                fecha_entrega: fechaEntrega,
                observacion_estado: observacion ?? null
            }
        );

        const actualizado = await manager.findOne(Equipaje, {
            where: { id_equipaje },
            relations: { boleto: { pasajero: true }, corrida: true }
        });

        const historial = await manager.find(HistorialEquipaje, {
            where: { id_equipaje },
            order: { fecha_cambio: "ASC" }
        });

        return { ...actualizado, historial };
    });
}