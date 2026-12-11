import { Router } from "express";
import corridaRoutes from "./corrida.routes";
import boletoRoutes from "./boleto.routes";

const router = Router();

router.use("/corridas", corridaRoutes);
router.use("/boletos", boletoRoutes);

export default router;