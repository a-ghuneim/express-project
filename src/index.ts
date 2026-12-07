
import express from "express";
import db from "./config/database.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/error.middleware.js";
import { authenticate } from "./middleware/auth.middleware.js";
import categoriesRoutes from "./routes/categories.routes.js";
import authorsRoutes from "./routes/authors.routes.js";
import readersRoutes from "./routes/readers.routes.js";
import booksRoutes from "./routes/books.routes.js";
import rentalRecordsRoutes from "./routes/rental-records.routes.js";
import authRoutes from "./routes/auth.routes.js";


const app = express();
app.use(express.json());
app.use(cookieParser());
const PORT: number = 3000;

app.use("/api/categories", authenticate, categoriesRoutes);
app.use("/api/authors", authenticate, authorsRoutes);
app.use("/api/books", authenticate, booksRoutes);
app.use("/api/readers", authenticate, readersRoutes);
app.use("/api/rental-records", authenticate, rentalRecordsRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Library Management API",
  });
});

app.use(errorHandler);

async function startServer() {
  try {
    const result = await db.raw(
      "SELECT current_database() AS database, current_user AS username"
    );

    console.log("Database connected:", result.rows[0]);

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    await db.destroy();
    process.exit(1);
  }
}

void startServer();
