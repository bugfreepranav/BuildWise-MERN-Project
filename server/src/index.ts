import "dotenv/config";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { getEnv } from "./config/env.js";
import { createApp } from "./app.js";

async function startServer() {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`BuildWise API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start BuildWise API:", err);
  process.exit(1);
});
