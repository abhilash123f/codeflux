import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, count } from "drizzle-orm";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projectsCount = await db
    .select({ count: count() })
    .from(projects)
    .where(eq(projects.userId, user.id));

  return NextResponse.json({
    projectCount: projectsCount[0]?.count || 0,
  });
}
