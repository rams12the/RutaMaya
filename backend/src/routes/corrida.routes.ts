import { Router } from "express";
import { crear, cancelar } from "../controllers/corrida.controller";
import { asignar as asignarConductor } from "../controllers/conductor.controller";
import { asignar as asignarAnden } from "../controllers/anden.controller";

const router = Router();

router.post("/", crear);
router.patch("/:id/cancelar", cancelar);
router.post("/:id/asignar-conductor", asignarConductor);
router.post("/:id/asignar-anden", asignarAnden);

export default router;