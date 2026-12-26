import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const existingPrisma = globalForPrisma.prisma;
if (
  existingPrisma &&
  (
    !("leadershipPeriod" in (existingPrisma as unknown as Record<string, unknown>)) ||
    !("facultyProfile" in (existingPrisma as unknown as Record<string, unknown>)) ||
    !("documentSignRequest" in (existingPrisma as unknown as Record<string, unknown>)) ||
    !("documentSignLog" in (existingPrisma as unknown as Record<string, unknown>))
  )
) {
  void existingPrisma.$disconnect();
  globalForPrisma.prisma = undefined;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
