import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { createStoryboard } from "@/lib/ai/director";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const prompt = typeof body === "object" && body !== null && "prompt" in body
    ? (body as { prompt?: unknown }).prompt
    : undefined;

  if (typeof prompt !== "string" || prompt.trim().length < 8) {
    return NextResponse.json({ error: "Prompt must contain at least 8 characters." }, { status: 400 });
  }

  if (prompt.length > 4000) {
    return NextResponse.json({ error: "Prompt must be 4000 characters or fewer." }, { status: 400 });
  }

  try {
    const storyboard = await createStoryboard(prompt.trim());
    return NextResponse.json({ storyboard });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "AI returned a storyboard with an invalid structure.", details: error.issues }, { status: 502 });
    }

    const message = error instanceof Error ? error.message : "Unexpected storyboard generation error.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
