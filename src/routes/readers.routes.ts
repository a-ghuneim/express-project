import { Router } from "express";
import {
  getReaders,
  getReaderById,
  storeReader,
  putReader,
  destroyReader,
} from "../controllers/readers.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import { createReaderSchema, updateReaderSchema } from "../validators/readers.validator.js";
import { authorize } from "../middleware/authorize.middleware.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getReaders);
router.get("/:id", validateParams(idParamSchema), getReaderById);
router.post("/", authorize("admin", "librarian"), validateBody(createReaderSchema), storeReader);
router.put(
  "/:id",
  authorize("admin", "librarian"),
  validateParams(idParamSchema),
  validateBody(updateReaderSchema),
  putReader,
);
router.delete("/:id", authorize("admin"), validateParams(idParamSchema), destroyReader);

export default router;
