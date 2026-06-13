import { startCronScheduler } from "./services/cron-scheduler";
import { logger } from "./lib/logger";

// Load environment variables for standalone execution
try {
  const dotenv = require("dotenv");
  dotenv.config();
} catch (e) {
  // Silent fallback if dotenv is not present (e.g., loaded directly by container env)
}

logger.info("Starting standalone cron scheduler process...");
startCronScheduler();
