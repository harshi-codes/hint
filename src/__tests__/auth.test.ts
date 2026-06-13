import { describe, it, expect } from "vitest";
import { hashPassword, comparePassword, signToken, verifyToken, UserTokenPayload } from "../lib/auth";

describe("Authentication Utilities", () => {
  describe("Password Hashing", () => {
    it("should hash password and verify successfully", async () => {
      const password = "mySecurePassword123";
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      
      const isMatch = await comparePassword(password, hash);
      expect(isMatch).toBe(true);
      
      const isWrongMatch = await comparePassword("wrongPassword", hash);
      expect(isWrongMatch).toBe(false);
    });
  });

  describe("JWT Tokens", () => {
    it("should sign and verify JWT tokens", () => {
      const payload: UserTokenPayload = {
        userId: "user-123-uuid",
        email: "jane@example.com",
        name: "Jane Doe",
      };
      
      const token = signToken(payload);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      
      const decoded = verifyToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(payload.userId);
      expect(decoded?.email).toBe(payload.email);
      expect(decoded?.name).toBe(payload.name);
    });

    it("should return null for invalid tokens", () => {
      const decoded = verifyToken("invalid-token-string");
      expect(decoded).toBeNull();
    });
  });
});
