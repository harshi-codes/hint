import { handleApiRoute, createSuccessResponse } from "@/lib/api-wrapper";

export const GET = handleApiRoute(async (req, { traceId }) => {
  const data = {
    candidateName: "Harshita Singh",
    email: "singhharshita551@gmail.com",
    repositoryUrl: "https://github.com/harshi-codes/hint",
    deploymentUrl: "TODO: Deploy to Vercel to obtain production URL",
    externalIntegration: "Telegram Bot API Notifications",
    features: [
      "JWT Authentication (Signup, Login, Profile)",
      "Meeting Transcript management with segments, speakers, and timestamps",
      "Grounded AI analysis using Gemini & OpenAI for summary, decisions, and action items with exact citations",
      "Action item status tracking (Pending, In Progress, Completed)",
      "Overdue action item detection endpoint",
      "Hourly node-cron scheduler for automated overdue reminders",
      "Centralized API error handler and logging middleware with request tracing (traceId)",
      "Swagger OpenAPI interactive documentation (/api/docs)"
    ]
  };

  return createSuccessResponse(data, traceId, 200);
});
