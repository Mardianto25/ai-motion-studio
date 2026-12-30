const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

type VideoAsset = {
  uri?: string;
  url?: string;
  data?: string;
  mime_type?: string;
  mimeType?: string;
};

type VideoInteraction = {
  id?: string;
  status?: string;
  errors?: Array<{ message?: string; code?: string }>;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; uri?: string; url?: string; data?: string; mime_type?: string; mimeType?: string }>;
  }>;
};

export function getGeminiApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured on the server.");
  return apiKey;
}

export async function getVideoInteraction(id: string): Promise<VideoInteraction> {
  const response = await fetch(`${INTERACTIONS_URL}/${encodeURIComponent(id)}`, {
    headers: { "x-goog-api-key": getGeminiApiKey() },
    cache: "no-store",
    signal: AbortSignal.timeout(30_000)
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Gemini video status failed (${response.status}): ${detail.slice(0, 500)}`);
  }

  return await response.json() as VideoInteraction;
}

export function getGeneratedVideo(interaction: VideoInteraction): VideoAsset | undefined {
  for (const step of interaction.steps ?? []) {
    if (step.type !== "model_output") continue;
    const asset = step.content?.find((item) => item.type === "video");
    if (asset) return asset;
  }
  return undefined;
}

export async function downloadGeneratedVideo(asset: VideoAsset): Promise<Response> {
  if (asset.data) {
    const bytes = Buffer.from(asset.data, "base64");
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": asset.mime_type || asset.mimeType || "video/mp4" } });
  }

  const uri = asset.uri || asset.url;
  if (!uri) throw new Error("Gemini completed the interaction but returned no video file.");

  const parsedUrl = new URL(uri);
  if (parsedUrl.hostname !== "generativelanguage.googleapis.com" || parsedUrl.protocol !== "https:") {
    throw new Error("Gemini returned an unsupported video download URL.");
  }

  const response = await fetch(parsedUrl, {
    headers: { "x-goog-api-key": getGeminiApiKey() },
    cache: "no-store",
    signal: AbortSignal.timeout(60_000)
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Video download failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return response;
}
