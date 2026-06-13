import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

export const GET = handleApiRoute(
  async (req, { params, traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const { id } = params;

    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: {
        segments: true,
      },
    });

    if (!meeting || meeting.userId !== user.userId) {
      throw new ApiError("NOT_FOUND", "Meeting not found", 404);
    }

    return createSuccessResponse(meeting, traceId, 200);
  },
  { isProtected: true }
);
