import { z } from "zod";
import prisma from "@/lib/prisma";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

const createMeetingSchema = z.object({
  title: z.string().min(1, "Meeting title is required"),
  participants: z.array(z.string()).min(1, "At least one participant is required"),
  meetingDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date format",
  }),
  transcript: z.string().min(1, "Transcript content is required"),
  segments: z
    .array(
      z.object({
        timestamp: z.string().regex(/^\d{2}:\d{2}$/, "Timestamp must be in MM:SS format"),
        speaker: z.string().min(1, "Speaker name is required"),
        text: z.string().min(1, "Segment text is required"),
      })
    )
    .default([]),
});

// GET /api/meetings
export const GET = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "10", 10)));
    const skip = (page - 1) * limit;

    const totalCount = await prisma.meeting.count({
      where: { userId: user.userId },
    });

    const meetings = await prisma.meeting.findMany({
      where: { userId: user.userId },
      skip,
      take: limit,
      orderBy: { meetingDate: "desc" },
    });

    const totalPages = Math.ceil(totalCount / limit);

    return createSuccessResponse(
      {
        meetings,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages,
        },
      },
      traceId
    );
  },
  { isProtected: true }
);

// POST /api/meetings
export const POST = handleApiRoute(
  async (req, { traceId, user }) => {
    if (!user) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);

    const body = await req.json().catch(() => ({}));
    const validated = createMeetingSchema.parse(body);

    const meeting = await prisma.meeting.create({
      data: {
        title: validated.title,
        participants: validated.participants,
        meetingDate: new Date(validated.meetingDate),
        transcript: validated.transcript,
        userId: user.userId,
        segments: {
          create: validated.segments,
        },
      },
      include: {
        segments: true,
      },
    });

    return createSuccessResponse(meeting, traceId, 201);
  },
  { isProtected: true }
);
