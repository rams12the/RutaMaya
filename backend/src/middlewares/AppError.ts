export class AppError extends Error {
    statusCode: number;

    constructor(mensaje: string, statusCode = 400) {
        super(mensaje);
        this.statusCode = statusCode;
    }
}