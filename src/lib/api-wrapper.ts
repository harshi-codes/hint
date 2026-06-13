import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { verifyToken, UserTokenPayload } from "./auth";
import { logger } from "./logger";

// Standard API response format
export interface UnifiedResponse<T = any> {
  traceId: string;
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 400,
    public details?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface RouteContext {
  params: any;
  traceId: string;
  user?: UserTokenPayload;
}

export function handleApiRoute<T = any>(
  handler: (req: Request, context: RouteContext) => Promise<Response | NextResponse<any>>,
  options?: { isProtected?: boolean }
) {
  return async (req: Request, { params }: { params: any }): Promise<Response> => {
    const startTime = Date.now();
    const url = new URL(req.url);
    const route = url.pathname;
    const method = req.method;

    // 1. Get or generate traceId
    let traceId = req.headers.get("x-trace-id");
    if (!traceId) {
      traceId = crypto.randomUUID();
    }

    // Prepare metadata for request log
    logger.info(`Incoming request: ${method} ${route}`, {
      traceId,
      method,
      route,
    });

    try {
      let user: UserTokenPayload | undefined;

      // 2. Authentication check
      if (options?.isProtected) {
        let token: string | undefined;

        // Try authorization header
        const authHeader = req.headers.get("authorization");
        console.log(`[DEBUG AUTH] Raw authorization header: "${authHeader}"`);
        
        if (authHeader) {
          const trimmed = authHeader.trim();
          if (trimmed.toLowerCase().startsWith("bearer ")) {
            token = trimmed.substring(7).trim();
          } else {
            token = trimmed;
          }
        }

        // Try cookie if no header
        if (!token) {
          const cookieHeader = req.headers.get("cookie");
          if (cookieHeader) {
            const cookies = Object.fromEntries(
              cookieHeader.split(";").map((cookie) => {
                const [key, ...val] = cookie.trim().split("=");
                return [key, val.join("=")];
              })
            );
            token = cookies["token"];
          }
        }

        // Strip double "Bearer " prefix if user accidentally typed it in Swagger UI input
        if (token && token.toLowerCase().startsWith("bearer ")) {
          token = token.substring(7).trim();
        }

        console.log(`[DEBUG AUTH] Extracted token length: ${token ? token.length : 0}`);

        if (!token) {
          throw new ApiError("UNAUTHORIZED", "Authentication token missing", 401);
        }

        let decoded: any = null;
        try {
          const jwt = require("jsonwebtoken");
          const secret = process.env.JWT_SECRET || "super-secret-key-change-me-in-production";
          decoded = jwt.verify(token, secret);
          console.log(`[DEBUG AUTH] jwt.verify success. Decoded payload:`, decoded);
        } catch (jwtError: any) {
          console.error(`[DEBUG AUTH] jwt.verify failed. Error message: "${jwtError.message}", Name: "${jwtError.name}"`);
        }

        if (!decoded) {
          throw new ApiError("UNAUTHORIZED", "Invalid or expired token", 401);
        }

        user = decoded;
      }

      // 3. Execute handler
      const resolvedParams = await params;
      const response = await handler(req, { params: resolvedParams, traceId, user });
      const statusCode = response.status;
      const duration = Date.now() - startTime;

      // Log success response
      logger.info(`Request completed: ${method} ${route} -> ${statusCode} (${duration}ms)`, {
        traceId,
        method,
        route,
        statusCode,
        durationMs: duration,
      });

      return response;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      let statusCode = 500;
      let code = "INTERNAL_SERVER_ERROR";
      let message = "An unexpected error occurred";
      let details: any = undefined;

      if (error instanceof ApiError) {
        statusCode = error.statusCode;
        code = error.code;
        message = error.message;
        details = error.details;
      } else if (error instanceof ZodError) {
        statusCode = 400;
        code = "VALIDATION_ERROR";
        // Combine multiple zod messages or pick the first
        message = error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ");
        details = error.issues;
      } else if (error.code === "P2002") {
        // Prisma unique constraint violation
        statusCode = 409;
        code = "CONFLICT";
        message = `Unique constraint failed on field: ${error.meta?.target || "unknown"}`;
      } else if (error.name === "PrismaClientKnownRequestError") {
        statusCode = 400;
        code = "DATABASE_ERROR";
        message = error.message || "A database operation failed";
      } else if (error instanceof Error) {
        message = error.message;
      }

      // Log error response
      logger.error(`Request failed: ${method} ${route} -> ${statusCode} (${duration}ms)`, {
        traceId,
        method,
        route,
        statusCode,
        durationMs: duration,
        error,
      });

      const errorPayload: UnifiedResponse = {
        traceId,
        success: false,
        error: {
          code,
          message,
          ...(details ? { details } : {}),
        },
      };

      return new Response(JSON.stringify(errorPayload), {
        status: statusCode,
        headers: {
          "Content-Type": "application/json",
          "x-trace-id": traceId,
        },
      });
    }
  };
}

// Utility to create a success response in the unified format
export function createSuccessResponse<T = any>(
  data: T,
  traceId: string,
  statusCode: number = 200
): Response {
  const successPayload: UnifiedResponse<T> = {
    traceId,
    success: true,
    data,
  };

  return new Response(JSON.stringify(successPayload), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "x-trace-id": traceId,
    },
  });
}
