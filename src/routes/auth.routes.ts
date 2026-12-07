
import { Router } from "express";
import { register, login, me, logout } from "../controllers/auth.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";

const router = Router();

router.post(
  "/register",
  authenticate,
  authorize("admin"),
  validateBody(registerSchema),
  register
);

router.post(
  "/login",
  validateBody(loginSchema),
  login
);

router.get(
  "/me",
  authenticate,
  me
);

router.post("/logout", logout);

export default router;
