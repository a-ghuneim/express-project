import { Router } from "express";
import { readerController } from "../controllers/readers.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import {
  createReaderSchema,
  updateReaderSchema,
} from "../validators/readers.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), readerController.list);
router.get("/:id", validateParams(idParamSchema), readerController.getById);
router.post("/", validateBody(createReaderSchema), readerController.store);
router.put("/:id", validateParams(idParamSchema), validateBody(updateReaderSchema), readerController.put);
router.delete("/:id", validateParams(idParamSchema), readerController.destroy);

export default router;
