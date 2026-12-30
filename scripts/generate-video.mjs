import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("Missing GEMINI_API_KEY repository secret.");

const prompt = process.env.VIDEO_PROMPT?.trim();
if (!prompt || prompt.length < 8) throw new Error("VIDEO_PROMPT must contain at least 8 characters.");

const model = process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.2-flash";
const aspectRatio = process.env.VIDEO_ASPECT_RATIO === "9:16" ? "9:16" : "16:9";
const duration = Number(process.env.VIDEO_DURATION || "8");
const resolution = process.env.VIDEO_RESOLUTION || "720p";

if (!Number.isInteger(duration) || duration < 3 || duration > 15) {
  throw new Error("VIDEO_DURATION must be an integer from 3 to 15 seconds.");
}
if (!["360p", "720p", "1080p", "4k"].includes(resolution)) {
  throw new Error("VIDEO_RESOLUTION must be 360p, 720p, 1080p, or 4k.");
}

const baseUrl = "https://generativelanguage.googleapis.com/v1beta/interactions";
const headers = { "Content-Type": "application/json", "x-goog-api-key": apiKey };

async function readJson(response) {
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(`Gemini returned non-JSON response (${response.status}): ${text.slice(0, 600)}`); }
  if (!response.ok) {
    throw new Error(`Gemini API error (${response.status}): ${data.error?.message || text.slice(0, 600)}`);
  }
  return data;
}

console.log(`Starting ${model} video generation: ${duration}s, ${resolution}, ${aspectRatio}`);
const start = await readJson(await fetch(baseUrl, {
  method: "POST",
  headers,
  body: JSON.stringify({
    model,
    input: prompt,
    background: true,
    store: true,
    stream: false,
    generation_config: { video_config: { task: "text_to_video" } },
    response_format: {
      type: "video",
      delivery: "inline",
      aspect_ratio: aspectRatio,
      duration: `${duration}s`,
      resolution
    }
  }),
  signal: AbortSignal.timeout(120_000)
}));

if (!start.id) throw new Error("Gemini did not return an interaction ID.");
console.log(`Interaction created: ${start.id}`);

let interaction = start;
const deadline = Date.now() + 20 * 60 * 1000;
while (interaction.status !== "completed" && interaction.status !== "failed") {
  if (Date.now() > deadline) throw new Error("Video generation exceeded the 20-minute workflow timeout.");
  await new Promise((resolve) => setTimeout(resolve, 10_000));
  interaction = await readJson(await fetch(`${baseUrl}/${encodeURIComponent(start.id)}`, {
    headers: { "x-goog-api-key": apiKey },
    signal: AbortSignal.timeout(60_000)
  }));
  console.log(`Generation status: ${interaction.status || "in_progress"}`);
}

if (interaction.status === "failed") {
  const errors = interaction.errors?.map((item) => item.message).filter(Boolean).join("; ");
  throw new Error(errors || "Gemini video generation failed.");
}

const videoContent = (interaction.steps || [])
  .filter((step) => step.type === "model_output")
  .flatMap((step) => step.content || [])
  .find((item) => item.type === "video");

if (!videoContent) throw new Error("Completed interaction did not contain a video output.");

let videoBytes;
if (videoContent.data) {
  videoBytes = Buffer.from(videoContent.data, "base64");
} else if (videoContent.uri || videoContent.url) {
  const videoUrl = new URL(videoContent.uri || videoContent.url);
  if (videoUrl.protocol !== "https:" || videoUrl.hostname !== "generativelanguage.googleapis.com") {
    throw new Error("Gemini returned an unsupported video URL.");
  }
  const downloaded = await fetch(videoUrl, { headers: { "x-goog-api-key": apiKey }, signal: AbortSignal.timeout(120_000) });
  if (!downloaded.ok) throw new Error(`Video download failed: HTTP ${downloaded.status}`);
  videoBytes = Buffer.from(await downloaded.arrayBuffer());
} else {
  throw new Error("Video output did not contain inline data or a download URI.");
}

if (videoBytes.length < 10_000) throw new Error("Generated video file is unexpectedly small.");
await mkdir("artifacts", { recursive: true });
const outputPath = path.join("artifacts", "generated-video.mp4");
await writeFile(outputPath, videoBytes);
console.log(`Video saved: ${outputPath} (${(videoBytes.length / 1024 / 1024).toFixed(2)} MB)`);
