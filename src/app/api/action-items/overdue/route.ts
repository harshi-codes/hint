import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

export const GET = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const now = new Date();

    const overdueActionItems = await prisma.actionItem.findMany({
      where: {
        status: {
          not: "COMPLETED",
        },
        dueDate: {
          lt: now,
        },
        meeting: {
          userId: user.userId,
        },
      },
      include: {
        meeting: {
          select: {
            title: true,
            meetingDate: true,
          },
        },
      },
      orderBy: {
        dueDate: "asc",
      },
    });

    return createSuccessResponse(overdueActionItems, traceId);
  },
  { isProtected: true }
);
