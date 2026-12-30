# AI Motion Studio

An extensible prompt-to-animation workspace built with Next.js, React, Motion for React, and Remotion.

## Current foundation (v0.1)

- Next.js App Router + TypeScript
- Interactive studio dashboard
- Remotion Player embedded in the browser
- Deterministic prompt-to-concept storyboard preview
- First frame-accurate 1920x1080, 30 FPS Remotion composition
- Motion for React UI transitions

> The current prompt action is a local deterministic prototype. It does not call Gemini yet.

## Requirements

- Node.js 20.9+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Remotion Studio and rendering

```bash
npm run studio
npm run render:demo
```

The demo render is written to `out/motion-demo.mp4`.

## Environment

Copy `.env.example` to `.env.local` when configuring AI features. Never commit API keys.

## Roadmap

1. AI Director: prompt parsing and structured storyboard generation (Gemini provider).
2. Scene engine: reusable scene types, camera moves, transitions, and keyframes.
3. Asset and character library with consistent visual identity.
4. Timeline editor and editable scene properties.
5. Audio, narration, captions, and beat synchronization.
6. Server-side MP4 rendering jobs and export management.
7. Automation and deployment workflows.

## Architecture principles

- Keep story data separate from rendering components.
- Use deterministic frame-based animation for export.
- Keep AI providers behind a server-side adapter.
- Validate generated story data before rendering.
- Never expose provider API keys in browser code.
