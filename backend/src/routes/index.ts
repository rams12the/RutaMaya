import { Router } from "express";
import corridaRoutes from "./corrida.routes";
import boletoRoutes from "./boleto.routes";
import consultaRoutes from "./consulta.routes";
import operacionesRoutes from "./operaciones.routes";

const router = Router();

router.use("/corridas", corridaRoutes);
router.use("/boletos", boletoRoutes);
router.use("/", consultaRoutes);
router.use("/", operacionesRoutes);

export default router;