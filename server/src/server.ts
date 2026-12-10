import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { startJobFeedScheduler } from "./services/scheduler.js";

async function start() {
  await connectDatabase();
  startJobFeedScheduler();
  const server = app.listen(env.PORT, () => console.info(`TalentIQ API listening on ${env.PORT}`));
  const shutdown = (signal: string) => {
    console.info(`${signal}: shutting down`);
    server.close(() => { void import("mongoose").then(({ default: mongoose }) => mongoose.disconnect()).finally(() => process.exit(0)); });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
start().catch((error: unknown) => { console.error("API startup failed", error); process.exit(1); });
