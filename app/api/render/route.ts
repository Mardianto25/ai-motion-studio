import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { StoryboardSchema } from "@/lib/storyboard/schema";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  let temporaryDirectory: string | undefined;

  try {
    const payload: unknown = await request.json();
    const parsed = StoryboardSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: "Storyboard tidak valid.", details: parsed.error.flatten() }, { status: 400 });
    }

    const storyboard = parsed.data;
    const durationInFrames = storyboard.scenes.reduce((total, scene) => total + scene.durationSeconds * 30, 0);
    if (durationInFrames > 3600) {
      return NextResponse.json({ error: "Durasi video maksimal 120 detik." }, { status: 400 });
    }

    temporaryDirectory = await mkdtemp(path.join(tmpdir(), "ai-motion-studio-"));
    const outputLocation = path.join(temporaryDirectory, `${randomUUID()}.mp4`);
    const serveUrl = await bundle({
      entryPoint: path.resolve(process.cwd(), "src/remotion/index.ts"),
      publicDir: path.resolve(process.cwd(), "public")
    });
    const inputProps = {
      title: storyboard.title,
      subtitle: storyboard.summary,
      scenes: storyboard.scenes
    };
    const composition = await selectComposition({
      serveUrl,
      id: "MotionDemo",
      inputProps
    });

    await renderMedia({
      composition: { ...composition, durationInFrames },
      serveUrl,
      codec: "h264",
      outputLocation,
      inputProps,
      concurrency: 2
    });

    const video = await readFile(outputLocation);
    return new Response(new Uint8Array(video), {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${storyboard.title.replace(/[^a-z0-9-_]+/gi, "-").slice(0, 60) || "ai-motion-video"}.mp4"`,
        "Content-Length": String(video.byteLength),
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("MP4 render failed:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Gagal melakukan render video."
    }, { status: 500 });
  } finally {
    if (temporaryDirectory) {
      await rm(temporaryDirectory, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
