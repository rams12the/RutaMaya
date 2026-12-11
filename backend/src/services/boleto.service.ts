import { AppDataSource } from "../config/data-source";
import { Boleto } from "../entity/Boleto";
import { Corrida } from "../entity/Corrida";
import { Asiento } from "../entity/Asiento";
import { Pasajero } from "../entity/Pasajero";
import { Tarifa } from "../entity/Tarifa";
import { Descuento } from "../entity/Descuento";
import { Pago } from "../entity/Pago";
import { HistorialBoleto } from "../entity/HistorialBoleto";
import { AppError } from "../middlewares/AppError";

const METODOS_PAGO = ["EFECTIVO", "TARJETA", "TRANSFERENCIA"];

interface DatosPasajero {
    nombre?: string;
    apellidos?: string;
    fecha_nacimiento?: string;
    telefono?: string;
    correo?: string;
}

interface DatosVenta {
    id_corrida?: number;
    id_pasajero?: number;
    pasajero?: DatosPasajero;
    id_asiento?: number;
    orden_escala_origen?: number;
    orden_escala_destino?: number;
    id_descuento?: number;
    metodo_pago?: string;
    referencia?: string;
}

interface DatosCambio {
    id_asiento?: number;
    orden_escala_origen?: number;
    orden_escala_destino?: number;
    motivo?: string;
}

function relacionesBoleto() {
    return {
        pasajero: true,
        corrida: true,
        asiento: true,
        tarifa: true,
        descuento: true,
        pagos: true
    };
}

export async function venderBoleto(datos: DatosVenta) {
    const { id_corrida, id_pasajero, pasajero, id_asiento, orden_escala_origen, orden_escala_destino, id_descuento, metodo_pago, referencia } = datos;

    if (!id_corrida || !id_asiento || !orden_escala_origen || !orden_escala_destino || !metodo_pago) {
        throw new AppError("Los campos id_corrida, id_asiento, orden_escala_origen, orden_escala_destino y metodo_pago son obligatorios.");
    }

    if (!id_pasajero && !pasajero) {
        throw new AppError("Debe enviar id_pasajero o los datos del pasajero.");
    }

    if (orden_escala_destino <= orden_escala_origen) {
        throw new AppError("La escala de destino debe ser posterior a la escala de origen.");
    }

    if (!METODOS_PAGO.includes(metodo_pago)) {
        throw new AppError("El método de pago debe ser EFECTIVO, TARJETA o TRANSFERENCIA.");
    }

    return AppDataSource.transaction(async (manager) => {
        const corrida = await manager.findOneBy(Corrida, { id_corrida });

        if (!corrida) {
            throw new AppError("La corrida no existe.", 404);
        }

        if (corrida.estado !== "PROGRAMADA") {
            throw new AppError(`No se pueden vender boletos para una corrida en estado ${corrida.estado}.`, 409);
        }

        const asiento = await manager.findOneBy(Asiento, { id_asiento });

        if (!asiento || !asiento.activo) {
            throw new AppError("El asiento no existe o no está activo.", 404);
        }

        let idPasajeroFinal = id_pasajero;

        if (id_pasajero) {
            const existe = await manager.findOneBy(Pasajero, { id_pasajero });

            if (!existe) {
                throw new AppError("El pasajero no existe.", 404);
            }
        } else if (pasajero) {
            if (!pasajero.nombre || !pasajero.apellidos || !pasajero.fecha_nacimiento) {
                throw new AppError("El pasajero requiere nombre, apellidos y fecha_nacimiento.");
            }

            const nuevo = await manager.save(Pasajero, {
                nombre: pasajero.nombre,
                apellidos: pasajero.apellidos,
                fecha_nacimiento: pasajero.fecha_nacimiento,
                telefono: pasajero.telefono ?? null,
                correo: pasajero.correo ?? null
            });

            idPasajeroFinal = nuevo.id_pasajero;
        }

        const tarifa = await manager.findOneBy(Tarifa, {
            id_ruta: corrida.id_ruta,
            id_tipo_servicio: corrida.id_tipo_servicio,
            orden_escala_origen,
            orden_escala_destino,
            activa: true
        });

        if (!tarifa) {
            throw new AppError("No existe una tarifa activa para ese tramo y tipo de servicio.", 404);
        }

        const precioBase = Number(tarifa.precio);
        let montoDescuento = 0;

        if (id_descuento) {
            const descuento = await manager.findOneBy(Descuento, { id_descuento, activo: true });

            if (!descuento) {
                throw new AppError("El descuento no existe o no está activo.", 404);
            }

            montoDescuento = Math.round(precioBase * Number(descuento.porcentaje)) / 100;
        }

        const boleto = await manager.save(Boleto, {
            id_pasajero: idPasajeroFinal,
            id_corrida,
            id_ruta: corrida.id_ruta,
            id_asiento,
            orden_escala_origen,
            orden_escala_destino,
            id_tarifa: tarifa.id_tarifa,
            id_descuento: id_descuento ?? null,
            precio_base: precioBase.toFixed(2),
            monto_descuento: montoDescuento.toFixed(2)
        });

        await manager.save(Pago, {
            id_boleto: boleto.id_boleto,
            monto: (precioBase - montoDescuento).toFixed(2),
            metodo_pago,
            referencia: referencia ?? null
        });

        return manager.findOne(Boleto, {
            where: { id_boleto: boleto.id_boleto },
            relations: relacionesBoleto()
        });
    });
}

export async function cambiarAsiento(id_boleto: number, datos: DatosCambio) {
    if (!Number.isInteger(id_boleto)) {
        throw new AppError("El id del boleto debe ser un número entero.");
    }

    if (!datos.id_asiento && !datos.orden_escala_origen && !datos.orden_escala_destino) {
        throw new AppError("Debe enviar id_asiento, orden_escala_origen u orden_escala_destino.");
    }

    return AppDataSource.transaction(async (manager) => {
        const boleto = await manager.findOneBy(Boleto, { id_boleto });

        if (!boleto) {
            throw new AppError("El boleto no existe.", 404);
        }

        if (boleto.estado === "CANCELADO") {
            throw new AppError("No se puede modificar un boleto cancelado.", 409);
        }

        const anterior = {
            id_asiento: boleto.id_asiento,
            orden_escala_origen: boleto.orden_escala_origen,
            orden_escala_destino: boleto.orden_escala_destino
        };

        const nuevo = {
            id_asiento: datos.id_asiento ?? boleto.id_asiento,
            orden_escala_origen: datos.orden_escala_origen ?? boleto.orden_escala_origen,
            orden_escala_destino: datos.orden_escala_destino ?? boleto.orden_escala_destino
        };

        const cambioAsiento = nuevo.id_asiento !== anterior.id_asiento;
        const cambioTramo = nuevo.orden_escala_origen !== anterior.orden_escala_origen
            || nuevo.orden_escala_destino !== anterior.orden_escala_destino;

        if (!cambioAsiento && !cambioTramo) {
            throw new AppError("Los datos enviados son iguales a los actuales.");
        }

        if (nuevo.orden_escala_destino <= nuevo.orden_escala_origen) {
            throw new AppError("La escala de destino debe ser posterior a la escala de origen.");
        }

        if (cambioAsiento) {
            const asiento = await manager.findOneBy(Asiento, { id_asiento: nuevo.id_asiento });

            if (!asiento || !asiento.activo) {
                throw new AppError("El asiento no existe o no está activo.", 404);
            }
        }

        await manager.update(Boleto, { id_boleto }, nuevo);

        await manager.save(HistorialBoleto, {
            id_boleto,
            tipo_cambio: cambioAsiento && cambioTramo ? "MODIFICACION" : cambioAsiento ? "CAMBIO_ASIENTO" : "CAMBIO_TRAMO",
            datos_anteriores: anterior,
            datos_nuevos: nuevo,
            motivo: datos.motivo ?? null
        });

        return manager.findOne(Boleto, {
            where: { id_boleto },
            relations: relacionesBoleto()
        });
    });
}