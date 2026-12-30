# AI Motion Studio

An extensible prompt-to-animation workspace built with Next.js, React, Motion for React, and Remotion.

## Current foundation (v0.2)

- Next.js App Router + TypeScript
- Interactive studio dashboard with Remotion Player
- Gemini AI Director API route (server-side key only)
- Zod-validated storyboard contract
- Structured scenes with camera, motion, visual direction, and duration
- Starter preview when no AI storyboard has been generated

## Requirements

- Node.js 20.9+
- npm 10+

## Run locally

```bash
npm install
cp .env.example .env.local
```

Set `GEMINI_API_KEY` in `.env.local`, then run:

```bash
npm run dev
```

Open http://localhost:3000.

## AI Director API

`POST /api/storyboard`

Request:

```json
{ "prompt": "Create a cinematic animation about a house being built from an empty plot." }
```

Success response:

```json
{
  "storyboard": {
    "title": "A Home Takes Shape",
    "summary": "A visual journey from an empty plot to a finished home.",
    "style": "Cinematic architectural motion graphics",
    "aspectRatio": "16:9",
    "scenes": []
  }
}
```

The API validates prompt length, keeps the Gemini key on the server, requests JSON output, and validates the generated storyboard before returning it.

## AI video generation

The studio can generate an 8-second, 720p video clip with Gemini Omni through the Gemini Interactions API. The API key stays on the server.

Configure these values in `.env.local` or your deployment environment:

```env
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_VIDEO_MODEL=gemini-omni-1.2-flash
```

The video-generation model requires access to Gemini Omni video generation and may require a paid Gemini API tier or available video quota. Each request generates one 8-second clip; this is separate from the Remotion storyboard MP4 export. The studio supports 16:9 and 9:16 output.

API routes:
- `POST /api/video` starts a background video-generation interaction.
- `GET /api/video?id=<interaction-id>` checks its status.
- `GET /api/video/download?id=<interaction-id>` streams the completed MP4.

Do not expose `GEMINI_API_KEY` in client-side code or commit it to Git.

## Generate AI video with GitHub Actions

1. Add a repository Actions secret named `GEMINI_API_KEY` (Settings → Secrets and variables → Actions → New repository secret).
2. Optional: add an Actions variable named `GEMINI_VIDEO_MODEL`. The default is `gemini-omni-1.2-flash`.
3. Open Actions → **Generate AI Video** → Run workflow.
4. Enter the prompt and choose aspect ratio, duration, and resolution.
5. Download the generated MP4 from the workflow run's **Artifacts** section.

The workflow runs manually via `workflow_dispatch`, uses `scripts/generate-video.mjs`, polls Gemini until completion (up to 20 minutes), and uploads `generated-video.mp4` as an artifact for 14 days. The Gemini API key is read only from GitHub Actions secrets and is never committed to the repository.

The selected Gemini model and API account must have video-generation access and sufficient quota. Higher resolutions and longer durations can cost more and take longer. Gemini Omni supports 3–15 second clips, 16:9 or 9:16, and resolutions up to 4K; actual availability depends on the model and account.

## Remotion Studio and rendering

```bash
npm run studio
npm run render:demo
```

The demo render is written to `out/motion-demo.mp4`.

## Roadmap

1. [x] AI Director and validated storyboard generation.
2. [ ] Scene renderer with camera moves, transitions, and keyframes.
3. [ ] Asset and character library with consistent visual identity.
4. [ ] Timeline editor and editable scene properties.
5. [ ] Audio, narration, captions, and beat synchronization.
6. [ ] Server-side MP4 rendering jobs and export management.
7. [ ] Automation and deployment workflows.

## Architecture principles

- Keep story data separate from rendering components.
- Use deterministic frame-based animation for export.
- Keep AI providers behind server-side adapters.
- Validate generated story data before rendering.
- Never expose provider API keys in browser code.
