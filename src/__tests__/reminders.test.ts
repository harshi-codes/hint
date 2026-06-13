import { describe, it, expect, vi, beforeEach } from "vitest";
import { runOverdueReminderJob } from "../services/cron-scheduler";
import prisma from "../lib/prisma";
import * as telegramService from "../services/telegram-service";

// Mock Prisma
vi.mock("../lib/prisma", () => {
  return {
    default: {
      actionItem: {
        findMany: vi.fn(),
      },
      reminderHistory: {
        create: vi.fn(),
      },
    },
  };
});

// Mock Telegram
vi.mock("../services/telegram-service", () => {
  return {
    sendTelegramNotification: vi.fn(),
  };
});

describe("Scheduled Reminder Subsystem", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should process overdue action items and log successfully", async () => {
    const overdueMockItems = [
      {
        id: "item-uuid-1",
        task: "Write unit tests",
        assignee: "Alice",
        dueDate: new Date("2026-05-01T00:00:00Z"),
        status: "PENDING",
        meetingId: "meeting-uuid",
        meeting: { title: "Arch Sprint" },
      },
      {
        id: "item-uuid-2",
        task: "Configure telemetry",
        assignee: "Bob",
        dueDate: new Date("2026-05-15T00:00:00Z"),
        status: "IN_PROGRESS",
        meetingId: "meeting-uuid",
        meeting: { title: "Arch Sprint" },
      },
    ];

    // Mock Prisma findMany to return overdue items
    vi.mocked(prisma.actionItem.findMany).mockResolvedValue(overdueMockItems as any);
    
    // Mock Telegram send to succeed
    vi.mocked(telegramService.sendTelegramNotification).mockResolvedValue({ success: true });
    
    // Mock Prisma reminderHistory create to resolve
    vi.mocked(prisma.reminderHistory.create).mockResolvedValue({} as any);

    const result = await runOverdueReminderJob("test-trace-id");

    // 1. Check count of processed items
    expect(result.processedCount).toBe(2);
    expect(result.successCount).toBe(2);
    expect(result.failedCount).toBe(0);

    // 2. Verify findMany filter logic was checked correctly (called once)
    expect(prisma.actionItem.findMany).toHaveBeenCalledTimes(1);

    // 3. Verify telegram notify was dispatched for each overdue item
    expect(telegramService.sendTelegramNotification).toHaveBeenCalledTimes(2);

    // Verify content structure of the first call
    const firstCallArgs = vi.mocked(telegramService.sendTelegramNotification).mock.calls[0];
    expect(firstCallArgs[0]).toContain("Write unit tests");
    expect(firstCallArgs[0]).toContain("Alice");
    expect(firstCallArgs[0]).toContain("2026-05-01");
    expect(firstCallArgs[0]).toContain("Arch Sprint");

    // 4. Verify history log was created with correct values
    expect(prisma.reminderHistory.create).toHaveBeenCalledTimes(2);
    const firstHistoryCall = vi.mocked(prisma.reminderHistory.create).mock.calls[0];
    expect(firstHistoryCall[0].data).toEqual({
      actionItemId: "item-uuid-1",
      sentTo: "Alice",
      status: "SUCCESS",
      traceId: "test-trace-id",
    });
  });

  it("should handle Telegram api send failures gracefully and log FAILED status", async () => {
    const overdueMockItems = [
      {
        id: "item-uuid-1",
        task: "Write unit tests",
        assignee: "Alice",
        dueDate: new Date("2026-05-01T00:00:00Z"),
        status: "PENDING",
        meetingId: "meeting-uuid",
        meeting: { title: "Arch Sprint" },
      },
    ];

    vi.mocked(prisma.actionItem.findMany).mockResolvedValue(overdueMockItems as any);
    vi.mocked(telegramService.sendTelegramNotification).mockResolvedValue({
      success: false,
      error: "Gateway Timeout",
    });
    vi.mocked(prisma.reminderHistory.create).mockResolvedValue({} as any);

    const result = await runOverdueReminderJob("test-trace-id");

    expect(result.processedCount).toBe(1);
    expect(result.successCount).toBe(0);
    expect(result.failedCount).toBe(1);

    expect(prisma.reminderHistory.create).toHaveBeenCalledTimes(1);
    const historyCall = vi.mocked(prisma.reminderHistory.create).mock.calls[0];
    expect(historyCall[0].data.status).toBe("FAILED");
  });
});
