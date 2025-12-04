/**
 * AI Client - Helper functions to call AI service endpoints
 */

const AI_SERVICE_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || "http://localhost:8000";

export interface AIIssue {
  line_start: number;
  line_end: number;
  type: string;
  severity: string;
  title: string;
  description: string;
  suggested_patch?: string;
}

export interface ReviewFileResponse {
  issues: AIIssue[];
  mock: boolean;
}

export interface ExplainResponse {
  explanation: string;
  mock: boolean;
}

export interface RefactorResponse {
  refactored_code: string;
  explanation: string;
  mock: boolean;
}

export interface GenerateTestsResponse {
  test_code: string;
  framework: string;
  mock: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  message: string;
  mock: boolean;
}

export async function reviewFile(
  filePath: string,
  content: string,
  language: string,
  modelId?: string,
): Promise<ReviewFileResponse> {
  const response = await fetch("/api/ai/review-file", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file_path: filePath, content, language, model_id: modelId }),
  });

  if (!response.ok) {
    throw new Error("Failed to review file");
  }

  return response.json();
}

export async function explainCode(
  content: string,
  language: string,
  selection?: string,
  question?: string,
  modelId?: string,
): Promise<ExplainResponse> {
  const response = await fetch("/api/ai/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, language, selection, question, model_id: modelId }),
  });

  if (!response.ok) {
    throw new Error("Failed to explain code");
  }

  return response.json();
}

export async function refactorCode(
  content: string,
  language: string,
  selection?: string,
  goal?: string,
  modelId?: string,
): Promise<RefactorResponse> {
  const response = await fetch("/api/ai/refactor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, language, selection, goal, model_id: modelId }),
  });

  if (!response.ok) {
    throw new Error("Failed to refactor code");
  }

  return response.json();
}

export async function generateTests(
  content: string,
  language: string,
  functionName?: string,
  modelId?: string,
): Promise<GenerateTestsResponse> {
  const response = await fetch("/api/ai/generate-tests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, language, function_name: functionName, model_id: modelId }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate tests");
  }

  return response.json();
}

export async function sendChatMessage(
  messages: ChatMessage[],
  currentFile?: string,
  relevantFiles?: string[],
  modelId?: string,
): Promise<ChatResponse> {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      current_file: currentFile,
      relevant_files: relevantFiles,
      model_id: modelId,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send chat message");
  }

  return response.json();
}
