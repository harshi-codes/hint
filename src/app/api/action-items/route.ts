import { z } from "zod";
import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

const createActionItemSchema = z.object({
  meetingId: z.string().uuid("Invalid meeting ID"),
  task: z.string().min(1, "Task description is required"),
  assignee: z.string().min(1, "Assignee is required"),
  dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid due date format",
  }),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).default("PENDING"),
});

// GET /api/action-items
export const GET = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const assignee = searchParams.get("assignee");
    const meetingId = searchParams.get("meetingId");

    const where: any = {
      meeting: {
        userId: user.userId,
      },
    };

    if (status) {
      if (status !== "PENDING" && status !== "IN_PROGRESS" && status !== "COMPLETED") {
        throw new ApiError("VALIDATION_ERROR", "Invalid status value", 400);
      }
      where.status = status;
    }

    if (assignee) {
      where.assignee = assignee;
    }

    if (meetingId) {
      where.meetingId = meetingId;
    }

    const actionItems = await prisma.actionItem.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return createSuccessResponse(actionItems, traceId);
  },
  { isProtected: true }
);

// POST /api/action-items
export const POST = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const body = await req.json().catch(() => ({}));
    const validated = createActionItemSchema.parse(body);

    // Verify meeting ownership
    const meeting = await prisma.meeting.findUnique({
      where: { id: validated.meetingId },
    });

    if (!meeting || meeting.userId !== user.userId) {
      throw new ApiError("NOT_FOUND", "Meeting not found or unauthorized", 404);
    }

    const actionItem = await prisma.actionItem.create({
      data: {
        meetingId: validated.meetingId,
        task: validated.task,
        assignee: validated.assignee,
        dueDate: new Date(validated.dueDate),
        status: validated.status,
      },
    });

    return createSuccessResponse(actionItem, traceId, 201);
  },
  { isProtected: true }
);
