import { Router } from "express";
import { terminales, rutas, escalas, corridas, corrida, asientos, pasajeros, boletos, boleto } from "../controllers/consulta.controller";

const router = Router();

router.get("/terminales", terminales);
router.get("/rutas", rutas);
router.get("/rutas/:id/escalas", escalas);
router.get("/corridas", corridas);
router.get("/corridas/:id", corrida);
router.get("/corridas/:id/asientos", asientos);
router.get("/pasajeros", pasajeros);
router.get("/boletos", boletos);
router.get("/boletos/:id", boleto);

export default router;