import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/data-source";
import routes from "./routes/index";
import { rutaNoEncontrada, manejarErrores } from "./middlewares/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
    try {
        await AppDataSource.query("SELECT 1");

        res.status(200).json({
            mensaje: "API RutaMaya funcionando",
            baseDeDatos: "Conectada"
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error de conexión",
            baseDeDatos: "Desconectada"
        });
    }
});

app.use("/api", routes);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;