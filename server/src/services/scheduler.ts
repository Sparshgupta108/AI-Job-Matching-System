import cron from "node-cron";
import { syncRemotiveJobs } from "./remotive.js";

export function startJobFeedScheduler() {
  const run = async () => {
    try {
      const result = await syncRemotiveJobs();
      console.info("Remotive feed sync completed", result);
    } catch (error) {
      console.error("Remotive feed sync failed", error);
    }
  };
  void run();
  cron.schedule("0 */12 * * *", () => { void run(); }, { timezone: "UTC" });
}
