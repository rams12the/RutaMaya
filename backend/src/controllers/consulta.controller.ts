import { Request, Response } from "express";
import * as consulta from "../services/consulta.service";

export async function terminales(req: Request, res: Response): Promise<void> {
    res.json(await consulta.listarTerminales());
}

export async function rutas(req: Request, res: Response): Promise<void> {
    res.json(await consulta.listarRutas());
}

export async function escalas(req: Request, res: Response): Promise<void> {
    res.json(await consulta.listarEscalas(Number(req.params.id)));
}

export async function corridas(req: Request, res: Response): Promise<void> {
    res.json(await consulta.listarCorridas());
}

export async function corrida(req: Request, res: Response): Promise<void> {
    res.json(await consulta.obtenerCorrida(Number(req.params.id)));
}

export async function asientos(req: Request, res: Response): Promise<void> {
    const idAutobus = req.query.id_autobus ? Number(req.query.id_autobus) : undefined;

    res.json(await consulta.listarAsientos(
        Number(req.params.id),
        Number(req.query.origen),
        Number(req.query.destino),
        idAutobus
    ));
}

export async function pasajeros(req: Request, res: Response): Promise<void> {
    res.json(await consulta.listarPasajeros());
}

export async function boletos(req: Request, res: Response): Promise<void> {
    const idCorrida = req.query.id_corrida ? Number(req.query.id_corrida) : undefined;

    res.json(await consulta.listarBoletos(idCorrida));
}

export async function boleto(req: Request, res: Response): Promise<void> {
    res.json(await consulta.obtenerBoleto(Number(req.params.id)));
}