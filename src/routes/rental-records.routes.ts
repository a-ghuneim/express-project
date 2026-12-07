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
import { authorize } from "../middleware/authorize.middleware.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getRentalRecords);
router.get("/:id", validateParams(idParamSchema), getRentalRecordById);
router.post("/", authorize("admin", "librarian"), validateBody(createRentalRecordSchema), storeRentalRecord);
router.put(
  "/:id",
  authorize("admin", "librarian"),
  validateParams(idParamSchema),
  validateBody(updateRentalRecordSchema),
  putRentalRecord,
);
router.delete("/:id", authorize("admin"), validateParams(idParamSchema), destroyRentalRecord);

export default router;
