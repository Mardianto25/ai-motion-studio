"use client";

import { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { motion } from "motion/react";
import { StoryComposition } from "@/src/remotion/StoryComposition";
import type { Storyboard } from "@/lib/storyboard/schema";

const defaultPrompt = "Create a cinematic sequence showing a modern family house being built from an empty plot of land. Show site preparation, foundation, walls, roof and the finished home. Use realistic architectural motion graphics.";

const starterScenes = [
  { id: "scene-01", title: "Opening frame", description: "Establish the visual world and introduce the subject.", visualDirection: "", camera: "push-in" as const, motion: "fade" as const, durationSeconds: 3 },
  { id: "scene-02", title: "Main movement", description: "Reveal the main subject with layered motion.", visualDirection: "", camera: "tracking" as const, motion: "rise" as const, durationSeconds: 3 },
  { id: "scene-03", title: "Closing beat", description: "Resolve the composition with a clear final visual.", visualDirection: "", camera: "pull-out" as const, motion: "reveal" as const, durationSeconds: 2 }
];

export default function StudioClient() {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [title, setTitle] = useState("Ideas in Motion");
  const [subtitle, setSubtitle] = useState("From a simple prompt to a moving story.");
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [videoGenerating, setVideoGenerating] = useState(false);
  const [videoStatus, setVideoStatus] = useState("");
  const [videoError, setVideoError] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoAspectRatio, setVideoAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const scenes = useMemo(() => storyboard?.scenes ?? starterScenes, [storyboard]);
  const totalSeconds = scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);

  async function exportVideo() {
    if (!storyboard || rendering) return;
    setRendering(true);
    setError("");
    try {
      const response = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storyboard)
      });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error || "MP4 export failed.");
      }
      const video = await response.blob();
      const url = URL.createObjectURL(video);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${storyboard.title.replace(/[^a-z0-9-_]+/gi, "-").slice(0, 60) || "ai-motion-video"}.mp4`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unexpected render error.");
    } finally {
      setRendering(false);
    }
  }

  async function generateAiVideo() {
    if (prompt.trim().length < 8 || videoGenerating) return;
    setVideoGenerating(true);
    setVideoError("");
    setVideoUrl("");
    setVideoStatus("Mengirim prompt ke Gemini Omni...");
    try {
      const storyboardContext = storyboard
        ? `Storyboard: ${storyboard.title}. ${storyboard.summary}. Visual style: ${storyboard.style}. Scenes: ${storyboard.scenes.map((scene, index) => `${index + 1}. ${scene.title}: ${scene.description}. Visual: ${scene.visualDirection}`).join(" ")}.`
        : "";
      const videoPrompt = [
        "Create one coherent, cinematic, photorealistic 8-second video clip. Use realistic lighting, natural physics, detailed environments, smooth camera movement and professional film composition. No captions, no text, no watermark.",
        `User creative brief: ${prompt.trim()}`,
        storyboardContext,
        "Show the main action clearly in one continuous shot with a visually satisfying result."
      ].filter(Boolean).join("\n\n");

      const startResponse = await fetch("/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: videoPrompt, aspectRatio: videoAspectRatio })
      });
      const startData = await startResponse.json() as { id?: string; error?: string };
      if (!startResponse.ok || !startData.id) {
        throw new Error(startData.error || "Tidak dapat memulai AI video generation.");
      }

      for (let attempt = 0; attempt < 60; attempt += 1) {
        setVideoStatus(`Gemini sedang membuat video 8 detik... (${attempt + 1}/60)`);
        await new Promise((resolve) => window.setTimeout(resolve, 10000));
        const statusResponse = await fetch(`/api/video?id=${encodeURIComponent(startData.id!)}`, { cache: "no-store" });
        const statusData = await statusResponse.json() as { status?: string; downloadUrl?: string; error?: string };
        if (!statusResponse.ok || statusData.error) {
          throw new Error(statusData.error || "Gagal memeriksa proses video.");
        }
        if (statusData.status === "completed" && statusData.downloadUrl) {
          setVideoUrl(statusData.downloadUrl);
          setVideoStatus("Video AI berhasil dibuat · 720p");
          return;
        }
        if (statusData.status === "failed") {
          throw new Error("Gemini gagal membuat video. Coba prompt lain atau periksa kuota API.");
        }
      }
      throw new Error("Proses masih berjalan lebih dari 10 menit. Coba generate ulang beberapa saat lagi.");
    } catch (cause) {
      setVideoError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat membuat video.");
      setVideoStatus("Video generation gagal");
    } finally {
      setVideoGenerating(false);
    }
  }

  async function generate() {
    if (prompt.trim().length < 8 || loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/storyboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await response.json() as { storyboard?: Storyboard; error?: string };
      if (!response.ok || !data.storyboard) {
        throw new Error(data.error || "Storyboard generation failed.");
      }
      setStoryboard(data.storyboard);
      setTitle(data.storyboard.title);
      setSubtitle(data.storyboard.summary);
      setVideoAspectRatio(data.storyboard.aspectRatio === "9:16" ? "9:16" : "16:9");
      setGenerated(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="studio">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">M</div><span>AI MOTION STUDIO</span></div>
        <div className="top-meta">AI DIRECTOR <span style={{color:"#a3e635"}}>· V0.3</span></div>
      </header>
      <div className="workspace">
        <div className="eyebrow">Creative automation workspace</div>
        <h1>Make ideas move.</h1>
        <p className="subtitle">Turn a prompt into an AI storyboard, generate a photorealistic video clip, preview it and export MP4.</p>
        <div className="grid">
          <section className="panel">
            <div className="panel-head"><span><i className="dot" />LIVE CANVAS</span><span className="tag">1920 × 1080 · 30 FPS</span></div>
            <div className="preview-wrap">
              <div className="preview-frame">
                <Player component={StoryComposition} inputProps={{title, subtitle, scenes}} durationInFrames={Math.max(1, totalSeconds * 30)} compositionWidth={1920} compositionHeight={1080} fps={30} style={{width:"100%",height:"100%"}} controls autoPlay loop />
              </div>
              <div className="preview-controls"><span>REMOTION PLAYER</span><span>{totalSeconds.toFixed(0)} SECONDS · STORYBOARD</span><span>{generated ? "AI STORYBOARD" : "STARTER PREVIEW"}</span></div>
            </div>
            <div className="prompt-area">
              <label htmlFor="prompt">Describe your video</label>
              <textarea id="prompt" className="prompt-input" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Example: A modern house is built from an empty plot of land..." />
              <button className="primary-btn" onClick={generate} disabled={loading || prompt.trim().length < 8} style={{opacity:loading ? .7 : 1}}>
                {loading ? "✦  DIRECTOR IS CREATING STORYBOARD..." : "✦  GENERATE AI STORYBOARD"}
              </button>
              <button className="primary-btn" onClick={exportVideo} disabled={!storyboard || rendering} style={{marginTop:10,opacity:!storyboard || rendering ? .55 : 1,background:"#263a2b"}}>
                {rendering ? "◌  RENDERING MOTION GRAPHICS..." : "↓  EXPORT STORYBOARD · MP4"}
              </button>
              {error && <p role="alert" style={{color:"#fca5a5",fontSize:12,lineHeight:1.6,marginTop:10}}>{error}</p>}
              <div style={{borderTop:"1px solid #252d3b",marginTop:20,paddingTop:18}}>
                <label htmlFor="video-ratio">AI video aspect ratio</label>
                <select id="video-ratio" value={videoAspectRatio} onChange={(event) => setVideoAspectRatio(event.target.value as "16:9" | "9:16")} disabled={videoGenerating} style={{width:"100%",background:"#0b0f16",border:"1px solid #252d3b",borderRadius:9,padding:12,color:"#eef2f8",marginBottom:4}}>
                  <option value="16:9">16:9 · YouTube landscape</option>
                  <option value="9:16">9:16 · Shorts / Reels / TikTok</option>
                </select>
                <button className="primary-btn" onClick={generateAiVideo} disabled={videoGenerating || prompt.trim().length < 8} style={{background:"#67e8f9",color:"#07141a",opacity:videoGenerating ? .7 : 1}}>
                  {videoGenerating ? "◌  GENERATING REAL AI VIDEO..." : "✦  GENERATE AI VIDEO · 720P"}
                </button>
                {videoStatus && <p role="status" style={{color:"#a3e635",fontSize:11,lineHeight:1.6,marginTop:10}}>{videoStatus}</p>}
                {videoError && <p role="alert" style={{color:"#fca5a5",fontSize:12,lineHeight:1.6,marginTop:8}}>{videoError}</p>}
                {videoUrl && <div style={{marginTop:14}}>
                  <video key={videoUrl} controls playsInline src={videoUrl} style={{display:"block",width:"100%",borderRadius:10,background:"#05070b",aspectRatio:videoAspectRatio === "9:16" ? "9 / 16" : "16 / 9",maxHeight:520,objectFit:"contain"}} />
                  <a href={videoUrl} download="ai-motion-studio.mp4" className="primary-btn" style={{display:"block",textAlign:"center",textDecoration:"none",background:"#263a2b",color:"#eef2f8",marginTop:10}}>↓  DOWNLOAD GENERATED VIDEO · MP4</a>
                </div>}
                <p style={{color:"#8993a5",fontSize:10,lineHeight:1.6,marginTop:10}}>AI video uses Gemini Omni. Generation requires an API key and available video-generation quota; an 8-second 720p clip is generated per request.</p>
              </div>
            </div>
          </section>
          <aside className="panel">
            <div className="panel-head"><span>AI STORYBOARD</span><span className="tag">{scenes.length} SCENES</span></div>
            <div className="section" style={{borderTop:0}}>
              <div className="field-label">Generation status</div>
              <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:generated?"#a3e635":"#67e8f9"}}>
                <span className="dot" style={{background:generated?"#a3e635":"#67e8f9"}} />{loading ? "AI Director is working…" : generated ? "Storyboard generated by AI" : "Ready for your prompt"}
              </motion.div>
            </div>
            {storyboard && <div className="section"><div className="field-label">Visual direction</div><div className="scene-desc">{storyboard.style}</div><div style={{marginTop:9}}><span className="tag">{storyboard.aspectRatio}</span></div></div>}
            <div className="section">
              <div className="field-label">Scene breakdown</div>
              {scenes.map((scene,index) => (
                <motion.div className="scene" key={scene.id} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} transition={{delay:index*.06}}>
                  <div className="scene-num">{String(index+1).padStart(2,"0")}</div>
                  <div style={{flex:1}}><div className="scene-title">{scene.title}</div><div className="scene-desc">{scene.description}</div><div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap"}}><span className="tag">{scene.durationSeconds}s</span><span className="tag">{scene.camera}</span><span className="tag">{scene.motion}</span></div></div>
                </motion.div>
              ))}
            </div>
            <div className="section">
              <div className="field-label">Engine modules</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{["Gemini AI Director","Gemini Omni Video","Remotion Player","Motion for React","MP4 Export"].map((item)=><span className="tag" key={item}>{item}</span>)}</div>
            </div>
          </aside>
        </div>
        <div className="footer-note">AI MOTION STUDIO · GEMINI STORYBOARD · GEMINI OMNI TEXT-TO-VIDEO · REMOTION MP4 EXPORT.</div>
      </div>
    </main>
  );
}
