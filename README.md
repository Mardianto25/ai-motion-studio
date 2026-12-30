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
