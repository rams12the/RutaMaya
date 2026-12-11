import { Request, Response } from "express";
import { crearCorrida, cancelarCorrida } from "../services/corrida.service";

export async function crear(req: Request, res: Response): Promise<void> {
    const corrida = await crearCorrida(req.body ?? {});

    res.status(201).json({
        mensaje: "Corrida programada correctamente.",
        corrida
    });
}

export async function cancelar(req: Request, res: Response): Promise<void> {
    const resultado = await cancelarCorrida(Number(req.params.id));

    res.status(200).json(resultado);
}