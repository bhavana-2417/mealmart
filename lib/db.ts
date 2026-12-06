import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { mealmartPrisma?: PrismaClient };
export const prisma = globalForPrisma.mealmartPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.mealmartPrisma = prisma;
