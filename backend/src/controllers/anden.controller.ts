import { Request, Response } from "express";
import * as andenService from "../services/anden.service";

export async function listar(req: Request, res: Response): Promise<void> {
    const idTerminal = req.query.id_terminal ? Number(req.query.id_terminal) : undefined;
    res.json(await andenService.listarAndenes(idTerminal));
}

export async function asignaciones(req: Request, res: Response): Promise<void> {
    const idCorrida = req.query.id_corrida ? Number(req.query.id_corrida) : undefined;
    res.json(await andenService.listarAsignacionesAnden(idCorrida));
}

export async function asignar(req: Request, res: Response): Promise<void> {
    const asignacion = await andenService.asignarAnden(Number(req.params.id), req.body ?? {});

    res.status(201).json({
        mensaje: "Andén asignado correctamente.",
        asignacion
    });
}