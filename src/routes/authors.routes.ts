import { Router } from "express";
import {
  getAuthors,
  getAuthorById,
  storeAuthor,
  putAuthor,
  destroyAuthor,
} from "../controllers/authors.controller.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware.js";
import {
  idParamSchema,
  paginationSchema,
} from "../validators/common.validator.js";
import {
  createAuthorSchema,
  updateAuthorSchema,
} from "../validators/authors.validator.js";
import { authorize } from "../middleware/authorize.middleware.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getAuthors);
router.get("/:id", validateParams(idParamSchema), getAuthorById);
router.post(
  "/",
  authorize("admin", "librarian"),
  validateBody(createAuthorSchema),
  storeAuthor,
);
router.put(
  "/:id",
  authorize("admin", "librarian"),
  validateParams(idParamSchema),
  validateBody(updateAuthorSchema),
  putAuthor,
);
router.delete("/:id", authorize("admin"), validateParams(idParamSchema), destroyAuthor);

export default router;
