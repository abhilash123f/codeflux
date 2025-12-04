import { NextResponse } from "next/server";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export async function GET() {
  try {
    // Call AI service to get available models
    const response = await fetch(`${AI_SERVICE_URL}/models`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      throw new Error(`AI service error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching models from AI service:", error);
    
    // Return fallback models if backend is unavailable
    return NextResponse.json({
      models: [
        {
          id: "openrouter-llama-3.2",
          label: "Llama 3.2 3B",
          provider: "openrouter",
          model_name: "meta-llama/llama-3.2-3b-instruct:free",
          badge: "Free",
          description: "Fast and free",
        },
        {
          id: "openrouter-gemini",
          label: "Google Gemini Flash",
          provider: "openrouter",
          model_name: "google/gemini-flash-1.5:free",
          badge: "Free",
          description: "Google's fast model",
        },
        {
          id: "openrouter-phi3",
          label: "Microsoft Phi-3",
          provider: "openrouter",
          model_name: "microsoft/phi-3-mini-128k-instruct:free",
          badge: "Free",
          description: "Good for code",
        },
      ],
      default: "openrouter-llama-3.2",
    });
  }
}
