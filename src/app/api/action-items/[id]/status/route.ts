import { z } from "zod";
import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

const updateStatusSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
});

export const PATCH = handleApiRoute(
  async (req, { params, traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const { id } = params;
    const body = await req.json().catch(() => ({}));
    const validated = updateStatusSchema.parse(body);

    // 1. Fetch action item with meeting to verify owner
    const actionItem = await prisma.actionItem.findUnique({
      where: { id },
      include: {
        meeting: true,
      },
    });

    if (!actionItem || actionItem.meeting.userId !== user.userId) {
      throw new ApiError("NOT_FOUND", "Action item not found or unauthorized", 404);
    }

    // 2. Update status
    const updated = await prisma.actionItem.update({
      where: { id },
      data: {
        status: validated.status,
      },
    });

    return createSuccessResponse(updated, traceId, 200);
  },
  { isProtected: true }
);
