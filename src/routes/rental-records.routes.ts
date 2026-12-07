import { Router } from "express";
import { rentalRecordController } from "../controllers/rental-records.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import {
  createRentalRecordSchema,
  updateRentalRecordSchema,
} from "../validators/rental-records.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), rentalRecordController.list);
router.get("/:id", validateParams(idParamSchema), rentalRecordController.getById);
router.post("/", validateBody(createRentalRecordSchema), rentalRecordController.store);
router.put("/:id", validateParams(idParamSchema), validateBody(updateRentalRecordSchema), rentalRecordController.put);
router.delete("/:id", validateParams(idParamSchema), rentalRecordController.destroy);

export default router;
