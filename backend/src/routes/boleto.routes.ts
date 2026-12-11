import { Router } from "express";
import { vender, cambiar } from "../controllers/boleto.controller";

const router = Router();

router.post("/", vender);
router.patch("/:id/cambiar-asiento", cambiar);

export default router;