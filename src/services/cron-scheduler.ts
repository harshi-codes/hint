import cron, { ScheduledTask } from "node-cron";
import prisma from "@/lib/prisma";
import { sendTelegramNotification } from "./telegram-service";
import { logger } from "@/lib/logger";

/**
 * Runs the check for overdue action items and dispatches Telegram notifications.
 */
export async function runOverdueReminderJob(traceId: string): Promise<{
  processedCount: number;
  successCount: number;
  failedCount: number;
}> {
  logger.info("Starting overdue action items reminder job", { traceId });
  const now = new Date();

  try {
    // 1. Find overdue action items (status != COMPLETED and dueDate < now)
    const overdueItems = await prisma.actionItem.findMany({
      where: {
        status: {
          not: "COMPLETED",
        },
        dueDate: {
          lt: now,
        },
      },
      include: {
        meeting: {
          select: {
            title: true,
          },
        },
      },
    });

    logger.info(`Found ${overdueItems.length} overdue action items`, {
      traceId,
      count: overdueItems.length,
    });

    let successCount = 0;
    let failedCount = 0;

    for (const item of overdueItems) {
      // 2. Generate reminder payload
      const dueDateStr = item.dueDate.toISOString().split("T")[0];
      const message = `<b>Reminder: Overdue Task</b>\n` +
        `<b>Task:</b> ${item.task}\n` +
        `<b>Assigned To:</b> ${item.assignee}\n` +
        `<b>Due Date:</b> ${dueDateStr}\n` +
        `<b>Meeting:</b> ${item.meeting.title}`;

      // 3. Send reminder
      const result = await sendTelegramNotification(message, traceId);

      // 4. Save reminder history
      const historyStatus = result.success ? "SUCCESS" : "FAILED";
      
      await prisma.reminderHistory.create({
        data: {
          actionItemId: item.id,
          sentTo: item.assignee,
          status: historyStatus,
          traceId,
        },
      });

      if (result.success) {
        successCount++;
      } else {
        failedCount++;
      }
    }

    logger.info("Overdue action items reminder job completed", {
      traceId,
      processed: overdueItems.length,
      successCount,
      failedCount,
    });

    return {
      processedCount: overdueItems.length,
      successCount,
      failedCount,
    };
  } catch (error: any) {
    logger.error("Error running overdue reminder job", { traceId, error });
    throw error;
  }
}

let cronTask: ScheduledTask | null = null;

/**
 * Initializes the background node-cron scheduler.
 */
export function startCronScheduler() {
  // Prevent duplicate registration if running in development (hot reload)
  if (cronTask) {
    logger.info("Cron scheduler already running, skipping initialization");
    return;
  }

  // Hourly pattern: "0 * * * *" (runs at minute 0 of every hour)
  // For development testing, we could make it configurable or run every 5 minutes if a test flag is set,
  // but let's stick to the hourly standard, while allowing manual triggers.
  const cronPattern = process.env.CRON_PATTERN || "0 * * * *";

  logger.info(`Initializing cron scheduler with pattern: "${cronPattern}"`);

  cronTask = cron.schedule(cronPattern, async () => {
    const jobTraceId = crypto.randomUUID();
    logger.info("Triggering scheduled hourly reminder job", { traceId: jobTraceId });
    try {
      await runOverdueReminderJob(jobTraceId);
    } catch (err) {
      logger.error("Scheduled reminder job failed", { traceId: jobTraceId, error: err });
    }
  });

  logger.info("Cron scheduler started successfully");
}
