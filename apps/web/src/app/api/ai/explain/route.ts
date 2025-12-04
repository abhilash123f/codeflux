import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { content, language, selection, question, model_id } = body;

    if (!content || !language) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Call AI service
    const response = await fetch(`${AI_SERVICE_URL}/explain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, language, selection, question, model_id }),
    });

    if (!response.ok) {
      throw new Error(`AI service error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error calling AI service:", error);
    return NextResponse.json(
      { error: "Failed to explain code", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
