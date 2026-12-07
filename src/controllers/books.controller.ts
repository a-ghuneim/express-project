import { bookService } from "../services/books.service.js";
import { createCrudController } from "./crud.controller.js";

export const bookController = createCrudController(bookService, "Book");
