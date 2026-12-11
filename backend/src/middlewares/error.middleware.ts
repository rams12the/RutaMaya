import { Request, Response, NextFunction } from "express";
import { QueryFailedError } from "typeorm";
import { AppError } from "./AppError";

interface ErrorPostgres {
    code?: string;
    detail?: string;
    column?: string;
    constraint?: string;
    message: string;
}

const respuestasPostgres: Record<string, { status: number; mensaje: string }> = {
    "23505": { status: 409, mensaje: "Ya existe un registro con esos datos." },
    "23503": { status: 400, mensaje: "Uno de los registros relacionados no existe." },
    "23514": { status: 400, mensaje: "Los datos no cumplen con las reglas de la base de datos." },
    "23502": { status: 400, mensaje: "Falta un campo obligatorio." },
    "22P02": { status: 400, mensaje: "Uno de los datos tiene un formato inválido." },
    "22007": { status: 400, mensaje: "La fecha u hora tiene un formato inválido." },
    "22008": { status: 400, mensaje: "La fecha u hora está fuera de rango." }
};

export function rutaNoEncontrada(req: Request, res: Response): void {
    res.status(404).json({
        error: true,
        mensaje: `La ruta ${req.method} ${req.originalUrl} no existe.`
    });
}

export function manejarErrores(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: true, mensaje: err.message });
        return;
    }

    if (err instanceof QueryFailedError) {
        const pg = err.driverError as ErrorPostgres;

        if (pg.code === "P0001") {
            res.status(409).json({ error: true, mensaje: pg.message });
            return;
        }

        const respuesta = pg.code ? respuestasPostgres[pg.code] : undefined;

        if (respuesta) {
            res.status(respuesta.status).json({
                error: true,
                mensaje: respuesta.mensaje,
                detalle: pg.detail ?? pg.column ?? pg.constraint ?? null
            });
            return;
        }
    }

    if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({ error: true, mensaje: "El cuerpo de la petición no es un JSON válido." });
        return;
    }

    console.error(err);

    res.status(500).json({ error: true, mensaje: "Error interno del servidor." });
}