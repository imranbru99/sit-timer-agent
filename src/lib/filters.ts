import type { Prisma } from "@prisma/client";
import { worryChange } from "@/lib/sits";

export function sitWhere(base: Prisma.SitWhereInput, q: string, status: string, includePerson: boolean): Prisma.SitWhereInput {
  const where: Prisma.SitWhereInput = { ...base };
  const query = q.trim();
  if (query) {
    const ors: Prisma.SitWhereInput[] = [{ note: { contains: query } }, { filedLine: { contains: query } }];
    if (includePerson) {
      ors.push({ user: { name: { contains: query } } }, { user: { email: { contains: query } } });
    }
    where.OR = ors;
  }
  if (status === "filed") where.NOT = { filedLine: "" };
  if (status === "open") where.filedLine = "";
  return where;
}

export function matchesChange(before: number, after: number, status: string) {
  if (status !== "eased" && status !== "rose" && status !== "flat") return true;
  const change = worryChange(before, after);
  if (status === "eased") return change < 0;
  if (status === "rose") return change > 0;
  return change === 0;
}
