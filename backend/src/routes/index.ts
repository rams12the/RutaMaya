import { Router } from "express";
import corridaRoutes from "./corrida.routes";
import boletoRoutes from "./boleto.routes";
import consultaRoutes from "./consulta.routes";

const router = Router();

router.use("/corridas", corridaRoutes);
router.use("/boletos", boletoRoutes);
router.use("/", consultaRoutes);

export default router;