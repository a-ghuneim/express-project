import { readerService } from "../services/readers.service.js";
import { createCrudController } from "./crud.controller.js";

export const readerController = createCrudController(readerService, "Reader");
