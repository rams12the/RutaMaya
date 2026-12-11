import { AppDataSource } from "../config/data-source";
import { Anden } from "../entity/Anden";
import { AsignacionAnden } from "../entity/AsignacionAnden";
import { Corrida } from "../entity/Corrida";
import { AppError } from "../middlewares/AppError";

interface DatosAsignacionAnden {
    id_anden?: number;
    hora_inicio_prog?: string;
    hora_fin_prog?: string;
}

export async function listarAndenes(id_terminal?: number) {
    return AppDataSource.getRepository(Anden).find({
        where: id_terminal ? { id_terminal } : {},
        relations: { terminal: true },
        order: { id_terminal: "ASC", numero: "ASC" }
    });
}

export async function listarAsignacionesAnden(id_corrida?: number) {
    return AppDataSource.getRepository(AsignacionAnden).find({
        where: id_corrida ? { id_corrida } : {},
        relations: { anden: { terminal: true }, corrida: true },
        order: { hora_inicio_prog: "ASC" }
    });
}

export async function asignarAnden(id_corrida: number, datos: DatosAsignacionAnden) {
    if (!Number.isInteger(id_corrida) || id_corrida <= 0) {
        throw new AppError("El id de la corrida debe ser un número entero.");
    }

    const { id_anden, hora_inicio_prog, hora_fin_prog } = datos;

    if (!id_anden || !hora_inicio_prog || !hora_fin_prog) {
        throw new AppError("Los campos id_anden, hora_inicio_prog y hora_fin_prog son obligatorios.");
    }

    if (!Number.isInteger(id_anden) || id_anden <= 0) {
        throw new AppError("El id_anden debe ser un número entero.");
    }

    const inicio = new Date(hora_inicio_prog);
    const fin = new Date(hora_fin_prog);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
        throw new AppError("Las fechas hora_inicio_prog y hora_fin_prog deben tener un formato válido.");
    }

    if (fin <= inicio) {
        throw new AppError("La hora_fin_prog debe ser posterior a hora_inicio_prog.");
    }

    return AppDataSource.transaction(async (manager) => {
        const corrida = await manager.findOneBy(Corrida, { id_corrida });

        if (!corrida) {
            throw new AppError("La corrida no existe.", 404);
        }

        const anden = await manager.findOneBy(Anden, { id_anden });

        if (!anden) {
            throw new AppError("El andén no existe.", 404);
        }

        const asignacion = await manager.save(AsignacionAnden, {
            id_corrida,
            id_anden,
            hora_inicio_prog: inicio,
            hora_fin_prog: fin
        });

        return manager.findOne(AsignacionAnden, {
            where: { id_asignacion_anden: asignacion.id_asignacion_anden },
            relations: { anden: { terminal: true }, corrida: true }
        });
    });
}