import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  storeCategory,
  putCategory,
  destroyCategory,
} from "../controllers/categories.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/categories.validator.js";

const router = Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);

router.post("/", validateBody(createCategorySchema), storeCategory);

router.put("/:id", validateBody(updateCategorySchema), putCategory);

router.delete("/:id", destroyCategory);

export default router;
