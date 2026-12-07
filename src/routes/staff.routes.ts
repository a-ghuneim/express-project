import { Router } from "express";
import { destroyStaff, getStaff, getStaffById, putStaff, storeStaff } from "../controllers/staff.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";
import { protectCsrf } from "../middleware/csrf.middleware.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.middleware.js";
import { idParamSchema, paginationSchema } from "../validators/common.validator.js";
import { createStaffSchema, updateStaffSchema } from "../validators/staff.validator.js";

const router = Router();

router.use(authenticate, authorize("admin"), protectCsrf);
router.get("/", validateQuery(paginationSchema), getStaff);
router.get("/:id", validateParams(idParamSchema), getStaffById);
router.post("/", validateBody(createStaffSchema), storeStaff);
router.put("/:id", validateParams(idParamSchema), validateBody(updateStaffSchema), putStaff);
router.delete("/:id", validateParams(idParamSchema), destroyStaff);

export default router;
