import prisma from "./prisma";

export async function audit(
  action: string,
  opts: {
    userId?: string | null;
    entityType?: string;
    entityId?: string;
    oldValues?: any;
    newValues?: any;
    ipAddress?: string;
  } = {}
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        userId: opts.userId || null,
        entityType: opts.entityType,
        entityId: opts.entityId,
        oldValues: opts.oldValues,
        newValues: opts.newValues,
        ipAddress: opts.ipAddress,
      },
    });
  } catch (e) {
    console.warn("[audit] failed:", e);
  }
}
