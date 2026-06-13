import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";
import { analyzeMeetingTranscript } from "@/services/ai-service";

export const POST = handleApiRoute(
  async (req, { params, traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const { id } = params;

    // 1. Fetch meeting
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: {
        segments: true,
      },
    });

    if (!meeting || meeting.userId !== user.userId) {
      throw new ApiError("NOT_FOUND", "Meeting not found", 404);
    }

    if (meeting.segments.length === 0) {
      throw new ApiError("BAD_REQUEST", "Cannot analyze a meeting with no transcript segments", 400);
    }

    // 2. Perform AI meeting analysis
    const analysis = await analyzeMeetingTranscript(
      meeting.title,
      meeting.participants as string[],
      meeting.meetingDate,
      meeting.segments,
      traceId
    );

    // 3. Persist the generated Action Items to the database as PENDING tasks
    const persistedActionItems = await Promise.all(
      analysis.actionItems.map((item) =>
        prisma.actionItem.create({
          data: {
            meetingId: id,
            task: item.task,
            assignee: item.assignee,
            dueDate: new Date(item.dueDate),
            status: "PENDING",
          },
        })
      )
    );

    // 4. Return summary, decisions, action items (with DB ids), and follow ups
    return createSuccessResponse(
      {
        summary: analysis.summary,
        decisions: analysis.decisions,
        followUpSuggestions: analysis.followUpSuggestions,
        actionItems: persistedActionItems.map((ai, index) => ({
          id: ai.id,
          task: ai.task,
          assignee: ai.assignee,
          dueDate: ai.dueDate,
          status: ai.status,
          createdAt: ai.createdAt,
          citations: analysis.actionItems[index].citations,
        })),
      },
      traceId,
      200
    );
  },
  { isProtected: true }
);
