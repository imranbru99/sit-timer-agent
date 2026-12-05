import { writeAudit } from "@/lib/audit";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { sitEnabled } from "@/lib/settings";
import { sitLine } from "@/lib/sits";

export function parseSitPayload(payload: string) {
  let parsed: { sitId?: string };
  try {
    parsed = JSON.parse(payload) as { sitId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.sitId || typeof parsed.sitId !== "string") {
    throw new Error("Job payload is missing sitId.");
  }
  return { sitId: parsed.sitId };
}

export async function applySitChange(sitId: string, actorId: string | null) {
  const sit = await prisma.sit.findUnique({ where: { id: sitId }, include: { user: true } });
  if (!sit) throw new Error("That sit is no longer on the desk.");
  const when = isoDate(sit.satOn);

  if (!(await sitEnabled())) {
    const detail = `Skipped SIT_CHANGE for ${sit.user.email} on ${when} because sitEnabled is off. The filed sentence was not written.`;
    await writeAudit(actorId, "sit.skip", "Sit", sitId, detail);
    return detail;
  }

  const line = sitLine(sit.planned, sit.sat, sit.worryBefore, sit.worryAfter);
  const changed = sit.filedLine !== line;
  await prisma.sit.update({
    where: { id: sitId },
    data: { filedLine: line },
  });

  const detail = `SIT_CHANGE for ${sit.user.email} on ${when}: ${line}`;
  await writeAudit(actorId, "sit.file", "Sit", sitId, detail);

  if (changed && sit.user.notifyOnSit && sit.user.active) {
    await prisma.notification.create({
      data: {
        userId: sit.userId,
        title: "Sit filed",
        body: `${when}: ${line}`,
      },
    });
  }

  return detail;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "SIT_CHANGE") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseSitPayload(payload);
  return applySitChange(parsed.sitId, actorId);
}

export async function enqueueSitChange(sitId: string, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "SIT_CHANGE", status: "pending" },
    select: { id: true, payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { sitId?: string };
      return parsed.sitId === sitId;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "SIT_CHANGE",
      payload: JSON.stringify({ sitId }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
