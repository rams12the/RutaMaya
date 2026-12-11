import { Request, Response } from "express";
import * as equipajeService from "../services/equipaje.service";

export async function listar(req: Request, res: Response): Promise<void> {
    const idCorrida = req.query.id_corrida ? Number(req.query.id_corrida) : undefined;
    const idBoleto = req.query.id_boleto ? Number(req.query.id_boleto) : undefined;

    res.json(await equipajeService.listarEquipajes(idCorrida, idBoleto));
}

export async function obtener(req: Request, res: Response): Promise<void> {
    res.json(await equipajeService.obtenerEquipaje(Number(req.params.id)));
}

export async function registrar(req: Request, res: Response): Promise<void> {
    const equipaje = await equipajeService.registrarEquipaje(Number(req.params.id), req.body ?? {});

    res.status(201).json({
        mensaje: "Equipaje documentado correctamente.",
        equipaje
    });
}

export async function actualizarEstado(req: Request, res: Response): Promise<void> {
    const equipaje = await equipajeService.actualizarEstadoEquipaje(Number(req.params.id), req.body ?? {});

    res.status(200).json({
        mensaje: "Estado del equipaje actualizado correctamente.",
        equipaje
    });
}