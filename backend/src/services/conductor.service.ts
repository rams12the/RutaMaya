import { AppDataSource } from "../config/data-source";
import { Conductor } from "../entity/Conductor";
import { AsignacionConductor } from "../entity/AsignacionConductor";
import { Corrida } from "../entity/Corrida";
import { AppError } from "../middlewares/AppError";

const ROLES_VALIDOS = ["TITULAR", "RELEVO"];

interface DatosAsignacionConductor {
    id_conductor?: number;
    rol?: string;
}

export async function listarConductores(soloActivos?: boolean) {
    return AppDataSource.getRepository(Conductor).find({
        where: soloActivos ? { activo: true } : {},
        order: { id_conductor: "ASC" }
    });
}

export async function listarAsignacionesConductor(id_corrida?: number) {
    return AppDataSource.getRepository(AsignacionConductor).find({
        where: id_corrida ? { id_corrida } : {},
        relations: { conductor: true, corrida: true },
        order: { fecha_asignacion: "DESC" }
    });
}

export async function asignarConductor(id_corrida: number, datos: DatosAsignacionConductor) {
    if (!Number.isInteger(id_corrida) || id_corrida <= 0) {
        throw new AppError("El id de la corrida debe ser un número entero.");
    }

    const { id_conductor, rol } = datos;

    if (!id_conductor || !rol) {
        throw new AppError("Los campos id_conductor y rol son obligatorios.");
    }

    if (!Number.isInteger(id_conductor) || id_conductor <= 0) {
        throw new AppError("El id_conductor debe ser un número entero.");
    }

    const rolNormalizado = rol.toUpperCase();

    if (!ROLES_VALIDOS.includes(rolNormalizado)) {
        throw new AppError("El rol debe ser TITULAR o RELEVO.");
    }

    return AppDataSource.transaction(async (manager) => {
        const corrida = await manager.findOneBy(Corrida, { id_corrida });

        if (!corrida) {
            throw new AppError("La corrida no existe.", 404);
        }

        const conductor = await manager.findOneBy(Conductor, { id_conductor });

        if (!conductor) {
            throw new AppError("El conductor no existe.", 404);
        }

        const asignacion = await manager.save(AsignacionConductor, {
            id_corrida,
            id_conductor,
            rol: rolNormalizado
        });

        return manager.findOne(AsignacionConductor, {
            where: { id_asignacion_conductor: asignacion.id_asignacion_conductor },
            relations: { conductor: true, corrida: true }
        });
    });
}