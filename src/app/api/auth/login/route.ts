import { z } from "zod";
import prisma from "@/lib/prisma";
import { comparePassword, signToken } from "@/lib/auth";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const POST = handleApiRoute(async (req, { traceId }) => {
  const body = await req.json().catch(() => ({}));
  const validated = loginSchema.parse(body);

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: validated.email },
  });

  if (!user) {
    throw new ApiError("INVALID_CREDENTIALS", "Invalid email or password", 401);
  }

  // Verify password
  const isPasswordValid = await comparePassword(validated.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError("INVALID_CREDENTIALS", "Invalid email or password", 401);
  }

  // Generate JWT token
  const token = signToken({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  const data = {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  };

  const response = createSuccessResponse(data, traceId, 200);

  // Set JWT cookie
  response.headers.append(
    "Set-Cookie",
    `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
  );

  return response;
});
