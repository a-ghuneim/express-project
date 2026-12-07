
import express from "express";
import db from "./config/database.js";
import { errorHandler } from "./middleware/error.middleware.js";
import categoriesRoutes from "./routes/categories.routes.js";
import authorsRoutes from "./routes/authors.routes.js";
import readersRoutes from "./routes/readers.routes.js";
import booksRoutes from "./routes/books.routes.js";
import rentalRecordsRoutes from "./routes/rental-records.routes.js";

const app = express();
app.use(express.json());
const PORT: number = 3000;

app.use("/api/categories", categoriesRoutes);
app.use("/api/authors", authorsRoutes);
app.use("/api/readers", readersRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/rental-records", rentalRecordsRoutes);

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
