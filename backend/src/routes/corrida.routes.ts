import { Router } from "express";
import { crear, cancelar } from "../controllers/corrida.controller";

const router = Router();

router.post("/", crear);
router.patch("/:id/cancelar", cancelar);

export default router;