import { Router } from "express";
import * as conductorController from "../controllers/conductor.controller";
import * as andenController from "../controllers/anden.controller";
import * as equipajeController from "../controllers/equipaje.controller";

const router = Router();

router.get("/conductores", conductorController.listar);
router.get("/asignaciones-conductor", conductorController.asignaciones);

router.get("/andenes", andenController.listar);
router.get("/asignaciones-anden", andenController.asignaciones);

router.get("/equipajes", equipajeController.listar);
router.get("/equipajes/:id", equipajeController.obtener);
router.patch("/equipajes/:id/estado", equipajeController.actualizarEstado);

export default router;