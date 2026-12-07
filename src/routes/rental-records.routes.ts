import { Router } from "express";
import {
  getRentalRecords,
  getRentalRecordById,
  storeRentalRecord,
  putRentalRecord,
  destroyRentalRecord,
} from "../controllers/rental-records.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import { createRentalRecordSchema, updateRentalRecordSchema } from "../validators/rental-records.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getRentalRecords);
router.get("/:id", validateParams(idParamSchema), getRentalRecordById);
router.post("/", validateBody(createRentalRecordSchema), storeRentalRecord);
router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(updateRentalRecordSchema),
  putRentalRecord,
);
router.delete("/:id", validateParams(idParamSchema), destroyRentalRecord);

export default router;
