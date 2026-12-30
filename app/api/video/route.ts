import { NextRequest, NextResponse } from "next/server";
import { getGeneratedVideo, getVideoInteraction } from "@/lib/ai/video";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const input = body as { prompt?: unknown; aspectRatio?: unknown };
  if (typeof input.prompt !== "string" || input.prompt.trim().length < 8 || input.prompt.length > 5000) {
    return NextResponse.json({ error: "Prompt harus berisi 8–5000 karakter." }, { status: 400 });
  }
  const aspectRatio = input.aspectRatio === "9:16" ? "9:16" : "16:9";
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY belum dikonfigurasi di server." }, { status: 503 });
  }

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.2-flash",
        input: [{ type: "text", text: input.prompt.trim() }],
        response_format: {
          type: "video",
          delivery: "inline",
          duration: "8s",
          resolution: "720p",
          aspect_ratio: aspectRatio
        },
        generation_config: {
          video_config: { task: "text_to_video" }
        },
        background: true,
        store: true,
        stream: false
      }),
      signal: AbortSignal.timeout(55_000)
    });

    if (!response.ok) {
      const detail = await response.text();
      const status = response.status === 429 || response.status === 402 ? response.status : 502;
      return NextResponse.json({ error: `Gemini video request failed (${response.status}): ${detail.slice(0, 500)}` }, { status });
    }

    const interaction = await response.json() as { id?: string; status?: string };
    if (!interaction.id) {
      return NextResponse.json({ error: "Gemini tidak mengembalikan ID proses video." }, { status: 502 });
    }
    return NextResponse.json({ id: interaction.id, status: interaction.status || "in_progress" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memulai pembuatan video.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || id.length > 300) {
    return NextResponse.json({ error: "Interaction ID tidak valid." }, { status: 400 });
  }

  try {
    const interaction = await getVideoInteraction(id);
    if (interaction.status === "failed") {
      const message = interaction.errors?.map((item) => item.message).filter(Boolean).join("; ") || "Video generation failed.";
      return NextResponse.json({ status: "failed", error: message });
    }
    if (interaction.status === "completed") {
      const asset = getGeneratedVideo(interaction);
      if (!asset) return NextResponse.json({ status: "failed", error: "Video selesai tetapi file tidak ditemukan." });
      return NextResponse.json({ status: "completed", downloadUrl: `/api/video/download?id=${encodeURIComponent(id)}` });
    }
    return NextResponse.json({ status: interaction.status || "in_progress" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memeriksa status video.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
