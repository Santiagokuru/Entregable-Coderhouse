import{Router} from "express";
import { routingDetector } from "../middlewares/routingDetector.js";
import { getServices, getServiceById, createService, updateService, deleteService } from "../controllers/services.controller.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { serviceSchema, updateServiceSchema } from "../validation/service.validation.js";

const router = Router();

// ENDPOINTS PARA LOS SERVICIOS

router.get("/", routingDetector, getServices)

router.get("/:sid", routingDetector, getServiceById)

router.post("/", routingDetector,validateBody(serviceSchema), createService)

router.put("/:sid", routingDetector,validateBody(updateServiceSchema), updateService)

router.delete("/:sid", routingDetector, deleteService)

export default router;
