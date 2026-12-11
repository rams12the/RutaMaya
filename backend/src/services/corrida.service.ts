import { AppDataSource } from "../config/data-source";
import { Corrida } from "../entity/Corrida";
import { Ruta } from "../entity/Ruta";
import { TipoServicio } from "../entity/TipoServicio";
import { Escala } from "../entity/Escala";
import { ItinerarioCorrida } from "../entity/ItinerarioCorrida";
import { AppError } from "../middlewares/AppError";

interface DatosCorrida {
    id_ruta?: number;
    id_tipo_servicio?: number;
    fecha_hora_salida_prog?: string;
}

export async function crearCorrida(datos: DatosCorrida) {
    const { id_ruta, id_tipo_servicio, fecha_hora_salida_prog } = datos;

    if (!id_ruta || !id_tipo_servicio || !fecha_hora_salida_prog) {
        throw new AppError("Los campos id_ruta, id_tipo_servicio y fecha_hora_salida_prog son obligatorios.");
    }

    if (!Number.isInteger(id_ruta) || !Number.isInteger(id_tipo_servicio)) {
        throw new AppError("Los campos id_ruta e id_tipo_servicio deben ser números enteros.");
    }

    const salida = new Date(fecha_hora_salida_prog);

    if (isNaN(salida.getTime())) {
        throw new AppError("La fecha_hora_salida_prog no tiene un formato válido.");
    }

    if (salida <= new Date()) {
        throw new AppError("La fecha de salida debe ser posterior a la fecha actual.");
    }

    return AppDataSource.transaction(async (manager) => {
        const ruta = await manager.findOneBy(Ruta, { id_ruta });

        if (!ruta) {
            throw new AppError("La ruta no existe.", 404);
        }

        if (!ruta.activa) {
            throw new AppError("La ruta no está activa.");
        }

        const tipoServicio = await manager.findOneBy(TipoServicio, { id_tipo_servicio });

        if (!tipoServicio) {
            throw new AppError("El tipo de servicio no existe.", 404);
        }

        const escalas = await manager.find(Escala, {
            where: { id_ruta },
            order: { orden: "ASC" }
        });

        if (escalas.length < 2) {
            throw new AppError("La ruta debe tener al menos dos escalas.");
        }

        const minutosTotales = escalas[escalas.length - 1].tiempo_estimado_minutos;
        const llegada = new Date(salida.getTime() + minutosTotales * 60000);

        const corrida = await manager.save(Corrida, {
            id_ruta,
            id_tipo_servicio,
            fecha_hora_salida_prog: salida,
            fecha_hora_llegada_prog: llegada
        });

        const itinerario = escalas.map((escala, indice) => {
            const hora = new Date(salida.getTime() + escala.tiempo_estimado_minutos * 60000);

            return manager.create(ItinerarioCorrida, {
                id_corrida: corrida.id_corrida,
                id_escala: escala.id_escala,
                id_ruta,
                hora_llegada_prog: indice === 0 ? null : hora,
                hora_salida_prog: indice === escalas.length - 1 ? null : hora
            });
        });

        await manager.save(itinerario);

        return manager.findOne(Corrida, {
            where: { id_corrida: corrida.id_corrida },
            relations: {
                ruta: true,
                tipo_servicio: true,
                itinerario: { escala: { terminal: true } }
            },
            order: { itinerario: { id_itinerario: "ASC" } }
        });
    });
}

export async function cancelarCorrida(id_corrida: number) {
    if (!Number.isInteger(id_corrida)) {
        throw new AppError("El id de la corrida debe ser un número entero.");
    }

    const repositorio = AppDataSource.getRepository(Corrida);
    const corrida = await repositorio.findOneBy({ id_corrida });

    if (!corrida) {
        throw new AppError("La corrida no existe.", 404);
    }

    if (corrida.estado === "CANCELADA") {
        throw new AppError("La corrida ya está cancelada.", 409);
    }

    if (corrida.estado === "FINALIZADA") {
        throw new AppError("No se puede cancelar una corrida finalizada.", 409);
    }

    await repositorio.update({ id_corrida }, { estado: "CANCELADA" });

    const [resumen] = await AppDataSource.query(
        `SELECT
            (SELECT COUNT(*) FROM boleto WHERE id_corrida = $1 AND estado = 'CANCELADO')::int AS boletos_cancelados,
            (SELECT COUNT(*) FROM asignacion_conductor WHERE id_corrida = $1 AND estado_asignacion = 'LIBERADO')::int AS conductores_liberados,
            (SELECT COUNT(*) FROM asignacion_unidad WHERE id_corrida = $1 AND estado_asignacion = 'LIBERADO')::int AS autobuses_liberados,
            (SELECT COUNT(*) FROM asignacion_anden WHERE id_corrida = $1 AND estado_ocupacion = 'CANCELADA')::int AS andenes_cancelados,
            (SELECT COUNT(*) FROM equipaje WHERE id_corrida = $1 AND estado = 'DEVOLUCION_PENDIENTE')::int AS equipaje_devolucion_pendiente`,
        [id_corrida]
    );

    return {
        mensaje: "Corrida cancelada correctamente.",
        id_corrida,
        estado: "CANCELADA",
        cambios_automaticos: resumen
    };
}