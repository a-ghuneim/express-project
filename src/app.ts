import express from "express";
import cookieParser from "cookie-parser";
import { AppError } from "./errors/AppError.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { authenticate } from "./middleware/auth.middleware.js";
import { protectCsrf } from "./middleware/csrf.middleware.js";
import categoriesRoutes from "./routes/categories.routes.js";
import authorsRoutes from "./routes/authors.routes.js";
import readersRoutes from "./routes/readers.routes.js";
import booksRoutes from "./routes/books.routes.js";
import rentalRecordsRoutes from "./routes/rental-records.routes.js";
import authRoutes from "./routes/auth.routes.js";
import staffRoutes from "./routes/staff.routes.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use(cookieParser());

app.use("/api/categories", authenticate, protectCsrf, categoriesRoutes);
app.use("/api/authors", authenticate, protectCsrf, authorsRoutes);
app.use("/api/books", authenticate, protectCsrf, booksRoutes);
app.use("/api/readers", authenticate, protectCsrf, readersRoutes);
app.use("/api/rental-records", authenticate, protectCsrf, rentalRecordsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/staff", staffRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Welcome to the Library Management API" });
});

app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});
app.use(errorHandler);

export default app;
