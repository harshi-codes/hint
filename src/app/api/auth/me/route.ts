import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

export const GET = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const userData = await prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!userData) {
      throw new ApiError("NOT_FOUND", "User profile not found", 404);
    }

    return createSuccessResponse({ user: userData }, traceId, 200);
  },
  { isProtected: true }
);
