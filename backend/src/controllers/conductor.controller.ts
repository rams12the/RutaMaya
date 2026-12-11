import { Request, Response } from "express";
import * as conductorService from "../services/conductor.service";

export async function listar(req: Request, res: Response): Promise<void> {
    const soloActivos = req.query.activo === "true";
    res.json(await conductorService.listarConductores(soloActivos));
}

export async function asignaciones(req: Request, res: Response): Promise<void> {
    const idCorrida = req.query.id_corrida ? Number(req.query.id_corrida) : undefined;
    res.json(await conductorService.listarAsignacionesConductor(idCorrida));
}

export async function asignar(req: Request, res: Response): Promise<void> {
    const asignacion = await conductorService.asignarConductor(Number(req.params.id), req.body ?? {});

    res.status(201).json({
        mensaje: "Conductor asignado correctamente.",
        asignacion
    });
}