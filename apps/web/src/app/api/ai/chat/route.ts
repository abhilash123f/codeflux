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
    const { messages, current_file, relevant_files, model_id } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Missing or invalid messages" }, { status: 400 });
    }

    // Call AI service
    const response = await fetch(`${AI_SERVICE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, current_file, relevant_files, model_id }),
    });

    if (!response.ok) {
      throw new Error(`AI service error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error calling AI service:", error);
    return NextResponse.json(
      { error: "Failed to send chat message", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
