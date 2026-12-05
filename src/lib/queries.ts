import { matchesChange, sitWhere } from "@/lib/filters";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function listSits(base: Prisma.SitWhereInput, q: string, status: string, includePerson: boolean) {
  const rows = await prisma.sit.findMany({
    where: sitWhere(base, q, status, includePerson),
    include: includePerson ? { user: { select: { id: true, name: true, email: true } } } : undefined,
    orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
    take: 200,
  });
  return rows.filter((row) => matchesChange(row.worryBefore, row.worryAfter, status));
}

export function readQuery(params: { q?: string; status?: string; saved?: string; error?: string; processed?: string; completed?: string; failed?: string; next?: string }) {
  return {
    q: params.q || "",
    status: params.status || "",
    saved: params.saved,
    error: params.error,
    processed: params.processed,
    completed: params.completed,
    failed: params.failed,
    next: params.next || "",
  };
}
