
import express from "express";
import db from "./config/database.js";
import { errorHandler } from "./middleware/error.middleware.js";
import categoriesRoutes from "./routes/categories.routes.js";

const app = express();
app.use(express.json());
const PORT: number = 3000;

app.use(express.json());
app.use("/api/categories", categoriesRoutes);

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
