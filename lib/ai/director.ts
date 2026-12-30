import { StoryboardSchema, type Storyboard } from "@/lib/storyboard/schema";

const DEFAULT_MODEL = "gemini-2.5-flash";

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("Gemini response did not contain a JSON object.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

export async function createStoryboard(prompt: string): Promise<Storyboard> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Add it to .env.local on the server.");
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const instruction = [
    "You are the AI Director for a professional motion design studio.",
    "Turn the user's idea into a practical storyboard for an animated video.",
    "Return ONLY one valid JSON object. Do not use markdown or code fences.",
    "Create between 3 and 8 scenes. Scene durations must be integers from 2 to 15 seconds.",
    "Keep the visual direction concrete and animatable with layered shapes, typography, props, environments, or characters.",
    "Choose camera and motion values only from the supplied enums.",
    "Do not claim to have generated images, 3D assets, audio, or a rendered video.",
    "JSON shape:",
    JSON.stringify({
      title: "Short video title",
      summary: "One-sentence creative summary",
      style: "Visual style description",
      aspectRatio: "16:9",
      scenes: [{
        id: "scene-01",
        title: "Scene title",
        description: "What happens in this scene",
        visualDirection: "Specific composition, subjects, lighting, colors and layers",
        camera: "push-in",
        motion: "rise",
        durationSeconds: 5
      }]
    }),
    "camera enum: static, push-in, pull-out, pan-left, pan-right, tilt-up, tilt-down, tracking.",
    "motion enum: fade, rise, slide-left, slide-right, scale, parallax, orbit, reveal."
  ].join("\n");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instruction }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    }),
    signal: AbortSignal.timeout(45_000)
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Gemini request failed (${response.status}): ${detail.slice(0, 500)}`);
  }

  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();

  if (!text) {
    throw new Error("Gemini returned an empty storyboard.");
  }

  const parsed = extractJson(text);
  return StoryboardSchema.parse(parsed);
}
