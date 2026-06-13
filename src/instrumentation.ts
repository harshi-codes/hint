export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { startCronScheduler } = await import("./services/cron-scheduler");
      startCronScheduler();
    } catch (error) {
      console.error("Failed to register cron scheduler in instrumentation:", error);
    }
  }
}
