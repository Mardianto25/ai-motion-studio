import { NextRequest, NextResponse } from "next/server";
import { downloadGeneratedVideo, getGeneratedVideo, getVideoInteraction } from "@/lib/ai/video";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || id.length > 300) {
    return NextResponse.json({ error: "Interaction ID tidak valid." }, { status: 400 });
  }

  try {
    const interaction = await getVideoInteraction(id);
    if (interaction.status !== "completed") {
      return NextResponse.json({ error: "Video belum selesai dibuat." }, { status: 409 });
    }
    const asset = getGeneratedVideo(interaction);
    if (!asset) return NextResponse.json({ error: "File video tidak ditemukan." }, { status: 404 });

    const video = await downloadGeneratedVideo(asset);
    return new Response(video.body, {
      status: 200,
      headers: {
        "Content-Type": video.headers.get("Content-Type") || "video/mp4",
        "Content-Disposition": 'attachment; filename="ai-motion-studio.mp4"',
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengunduh video.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
