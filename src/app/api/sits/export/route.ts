import { NextResponse } from "next/server";
import { canViewSit } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: { userId?: string } = {};
  if (scope === "all") {
    if (!can(user, "export.sits") && !can(user, "sits.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.sit.findMany({
    where,
    orderBy: [{ satOn: "asc" }, { createdAt: "asc" }],
  });
  const visible = rows.filter((row) => canViewSit(user, row.userId));
  const csv = toCsv([
    ["planned", "sat", "before", "after"],
    ...visible.map((row) => [row.planned, row.sat, row.worryBefore, row.worryAfter]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sittimer-minutes.csv"',
    },
  });
}
