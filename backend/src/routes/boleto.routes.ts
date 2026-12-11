import { Router } from "express";
import { vender, cambiar } from "../controllers/boleto.controller";
import { registrar as registrarEquipaje } from "../controllers/equipaje.controller";

const router = Router();

router.post("/", vender);
router.patch("/:id/cambiar-asiento", cambiar);
router.post("/:id/equipaje", registrarEquipaje);

export default router;