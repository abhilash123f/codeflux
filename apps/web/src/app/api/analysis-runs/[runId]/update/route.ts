import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analysisRuns } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { sql } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ runId: string }> },
) {
  const { runId } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { status, summary, issuesFound } = body;

    // Update analysis run (only if owned by user)
    const updated = await db
      .update(analysisRuns)
      .set({
        status: status || undefined,
        summary: summary || undefined,
        issuesFound: issuesFound !== undefined ? issuesFound : undefined,
        updatedAt: new Date(),
      })
      .where(and(eq(analysisRuns.id, runId), eq(analysisRuns.userId, user.id)))
      .returning();

    if (!updated[0]) {
      return NextResponse.json({ error: "Analysis run not found" }, { status: 404 });
    }

    return NextResponse.json({ run: updated[0] });
  } catch (error) {
    console.error("Error updating analysis run:", error);
    return NextResponse.json({ error: "Failed to update analysis run" }, { status: 500 });
  }
}
