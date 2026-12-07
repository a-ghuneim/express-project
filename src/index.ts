import app from "./app.js";
import { getJwtSecret } from "./config/auth.js";
import db from "./config/database.js";

const port = 3000;

async function startServer(): Promise<void> {
  try {
    getJwtSecret();
    await db.raw("SELECT 1");

    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error(error instanceof Error && error.message.startsWith("JWT_SECRET")
      ? error.message
      : "Server startup failed. Check the PostgreSQL configuration.");
    await db.destroy();
    process.exitCode = 1;
  }
}

void startServer();
