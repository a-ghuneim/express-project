import { rentalRecordService } from "../services/rental-records.service.js";
import { createCrudController } from "./crud.controller.js";

export const rentalRecordController = createCrudController(rentalRecordService, "Rental record");
