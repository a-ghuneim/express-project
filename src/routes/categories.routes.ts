import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  storeCategory,
  putCategory,
  destroyCategory,
} from "../controllers/categories.controller.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/categories.validator.js";

const router = Router();

router.get(
  "/",
  validateQuery(paginationSchema),
  getCategories
);
router.get("/:id", validateParams(idParamSchema), getCategoryById);

router.post("/", validateBody(createCategorySchema), storeCategory);

router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(updateCategorySchema),
  putCategory,
);

router.delete("/:id", validateParams(idParamSchema), destroyCategory);

export default router;
