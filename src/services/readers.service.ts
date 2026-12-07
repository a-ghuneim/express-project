import type { Reader } from "../types/reader.js";
import type { CreateReaderInput } from "../validators/readers.validator.js";
import { createCrudService } from "./crud.service.js";

export const readerService = createCrudService<Reader, CreateReaderInput>(
  "readers",
  "Reader",
);
