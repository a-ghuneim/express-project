import { Router } from "express";
import { bookController } from "../controllers/books.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import {
  createBookSchema,
  updateBookSchema,
} from "../validators/books.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), bookController.list);
router.get("/:id", validateParams(idParamSchema), bookController.getById);
router.post("/", validateBody(createBookSchema), bookController.store);
router.put("/:id", validateParams(idParamSchema), validateBody(updateBookSchema), bookController.put);
router.delete("/:id", validateParams(idParamSchema), bookController.destroy);

export default router;
