import { Router } from "express";
import { register, login, me, logout } from "../controllers/auth.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";
import { protectCsrf } from "../middleware/csrf.middleware.js";
import { loginLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

router.post("/register", authenticate, authorize("admin"), protectCsrf, validateBody(registerSchema), register);
router.post("/login", loginLimiter, protectCsrf, validateBody(loginSchema), login);
router.get("/me", authenticate, me);
router.post("/logout", protectCsrf, logout);

export default router;
