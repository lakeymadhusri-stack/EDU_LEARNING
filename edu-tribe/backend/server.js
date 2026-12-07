import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = Number(process.env.PORT || 5000);

try {
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("PORT must be a valid TCP port number.");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required.");
  }
  if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL?.trim()) {
    throw new Error("CLIENT_URL is required in production.");
  }

  await connectDB();

  await new Promise((resolve, reject) => {
    const server = app.listen(PORT, () => resolve(server));
    server.once("error", reject);
  });

  console.log(`EDU TRIBE API listening on port ${PORT}`);
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
