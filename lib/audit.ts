import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function audit(input: {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Prisma.InputJsonValue;
  ip?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        meta: input.meta,
        ip: input.ip ?? null,
      },
    });
  } catch (error) {
    // Auditing must never break the request path.
    console.error("[audit] failed:", (error as Error).message);
  }
}
