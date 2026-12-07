import { Router } from "express";
import {
  getAuthors,
  getAuthorById,
  storeAuthor,
  putAuthor,
  destroyAuthor,
} from "../controllers/authors.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import { createAuthorSchema, updateAuthorSchema } from "../validators/authors.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getAuthors);
router.get("/:id", validateParams(idParamSchema), getAuthorById);
router.post("/", validateBody(createAuthorSchema), storeAuthor);
router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(updateAuthorSchema),
  putAuthor,
);
router.delete("/:id", validateParams(idParamSchema), destroyAuthor);

export default router;
