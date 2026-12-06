import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { prisma } from "@/lib/db";

const secret = process.env.BETTER_AUTH_SECRET;
if (process.env.NODE_ENV === "production" && !secret) throw new Error("BETTER_AUTH_SECRET must be configured in production.");

export const auth = betterAuth({
  appName: "MealMart",
  baseURL: process.env.BETTER_AUTH_URL || undefined,
  secret: secret || "mealmart-local-development-secret-change-before-deploy",
  database: prismaAdapter(prisma, { provider: "sqlite" }),
  emailAndPassword: { enabled: true, minPasswordLength: 10, maxPasswordLength: 128 },
  session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
});
