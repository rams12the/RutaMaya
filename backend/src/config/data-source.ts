import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import path from "node:path";
import { Terminal } from "../entity/Terminal";
import { Ruta } from "../entity/Ruta";
import { Escala } from "../entity/Escala";
import { TipoServicio } from "../entity/TipoServicio";
import { Corrida } from "../entity/Corrida";
import { ItinerarioCorrida } from "../entity/ItinerarioCorrida";
import { Pasajero } from "../entity/Pasajero";
import { Asiento } from "../entity/Asiento";
import { Tarifa } from "../entity/Tarifa";
import { Descuento } from "../entity/Descuento";
import { Boleto } from "../entity/Boleto";
import { Pago } from "../entity/Pago";
import { Reembolso } from "../entity/Reembolso";
import { HistorialBoleto } from "../entity/HistorialBoleto";
import { AsignacionUnidad } from "../entity/AsignacionUnidad";
import { Autobus } from "../entity/Autobus";
import { Conductor } from "../entity/Conductor";
import { AsignacionConductor } from "../entity/AsignacionConductor";
import { Anden } from "../entity/Anden";
import { AsignacionAnden } from "../entity/AsignacionAnden";
import { Equipaje } from "../entity/Equipaje";
import { HistorialEquipaje } from "../entity/HistorialEquipaje";

dotenv.config({
    path: path.resolve(__dirname, "../../../.env")
});

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: false,
    entities: [
        Terminal,
        Ruta,
        Escala,
        TipoServicio,
        Corrida,
        ItinerarioCorrida,
        Pasajero,
        Asiento,
        Tarifa,
        Descuento,
        Boleto,
        Pago,
        Reembolso,
        HistorialBoleto,
        AsignacionUnidad,
        Autobus,
        Conductor,
        AsignacionConductor,
        Anden,
        AsignacionAnden,
        Equipaje,
        HistorialEquipaje
    ]
});