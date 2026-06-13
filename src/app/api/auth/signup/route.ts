import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword, signToken } from "@/lib/auth";
import { handleApiRoute, createSuccessResponse, ApiError } from "@/lib/api-wrapper";

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const POST = handleApiRoute(async (req, { traceId }) => {
  const body = await req.json().catch(() => ({}));
  const validated = signupSchema.parse(body);

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: validated.email },
  });

  if (existingUser) {
    throw new ApiError("USER_EXISTS", "A user with this email already exists", 409);
  }

  // Hash password
  const passwordHash = await hashPassword(validated.password);

  // Create user
  const user = await prisma.user.create({
    data: {
      name: validated.name,
      email: validated.email,
      passwordHash,
    },
  });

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

  const response = createSuccessResponse(data, traceId, 201);
  
  // Set JWT cookie
  response.headers.append(
    "Set-Cookie",
    `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
  );

  return response;
});
