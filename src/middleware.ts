import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Check if traceId is already set
  let traceId = request.headers.get("x-trace-id");
  if (!traceId) {
    traceId = crypto.randomUUID();
  }

  // Set the header on request for downstream API handlers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-trace-id", traceId);

  // Proceed with the request
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Set the header in the response so client sees it
  response.headers.set("x-trace-id", traceId);
  return response;
}

// Only match API routes
export const config = {
  matcher: "/api/:path*",
};
