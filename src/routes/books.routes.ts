import { Router } from "express";
import {
  getBooks,
  getBookById,
  storeBook,
  putBook,
  destroyBook,
} from "../controllers/books.controller.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import { createBookSchema, updateBookSchema } from "../validators/books.validator.js";

const router = Router();

router.get("/", validateQuery(paginationSchema), getBooks);
router.get("/:id", validateParams(idParamSchema), getBookById);
router.post("/", validateBody(createBookSchema), storeBook);
router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(updateBookSchema),
  putBook,
);
router.delete("/:id", validateParams(idParamSchema), destroyBook);

export default router;
