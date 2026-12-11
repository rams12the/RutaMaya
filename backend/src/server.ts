import app from "./app";
import { AppDataSource } from "./config/data-source";

const PORT = 3000;

AppDataSource.initialize()
    .then(() => {
        console.log("Conexión exitosa con PostgreSQL");

        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Error al conectar con PostgreSQL:", error);
        process.exit(1);
    });