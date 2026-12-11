import { Router } from "express";
import corridaRoutes from "./corrida.routes";

const router = Router();

router.use("/corridas", corridaRoutes);

export default router;