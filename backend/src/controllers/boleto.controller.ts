import { Request, Response } from "express";
import { venderBoleto, cambiarAsiento } from "../services/boleto.service";

export async function vender(req: Request, res: Response): Promise<void> {
    const boleto = await venderBoleto(req.body ?? {});

    res.status(201).json({
        mensaje: "Boleto vendido correctamente.",
        boleto
    });
}

export async function cambiar(req: Request, res: Response): Promise<void> {
    const boleto = await cambiarAsiento(Number(req.params.id), req.body ?? {});

    res.status(200).json({
        mensaje: "Boleto actualizado correctamente.",
        boleto
    });
}