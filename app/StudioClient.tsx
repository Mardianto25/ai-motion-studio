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
  const [generated, setGenerated] = useState(false);\n  const [rendering, setRendering] = useState(false);
  const scenes = useMemo(() => storyboard?.scenes ?? starterScenes, [storyboard]);
  const totalSeconds = scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);

  async function exportVideo() {\n    if (!storyboard || rendering) return;\n    setRendering(true);\n    setError("");\n    try {\n      const response = await fetch("/api/render", {\n        method: "POST",\n        headers: { "Content-Type": "application/json" },\n        body: JSON.stringify(storyboard)\n      });\n      if (!response.ok) {\n        const data = await response.json() as { error?: string };\n        throw new Error(data.error || "MP4 export failed.");\n      }\n      const video = await response.blob();\n      const url = URL.createObjectURL(video);\n      const link = document.createElement("a");\n      link.href = url;\n      link.download = `${storyboard.title.replace(/[^a-z0-9-_]+/gi, "-").slice(0, 60) || "ai-motion-video"}.mp4`;\n      document.body.appendChild(link);\n      link.click();\n      link.remove();\n      URL.revokeObjectURL(url);\n    } catch (cause) {\n      setError(cause instanceof Error ? cause.message : "Unexpected render error.");\n    } finally {\n      setRendering(false);\n    }\n  }\n\n  async function generate() {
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
        <div className="top-meta">AI DIRECTOR <span style={{color:"#a3e635"}}>· V0.2</span></div>
      </header>
      <div className="workspace">
        <div className="eyebrow">Creative automation workspace</div>
        <h1>Make ideas move.</h1>
        <p className="subtitle">Describe a scene and let the AI Director turn your idea into a structured storyboard. Preview the first motion concept on the live canvas.</p>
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
              <label htmlFor="prompt">Describe your animation</label>
              <textarea id="prompt" className="prompt-input" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Example: A house rises from an empty plot of land, from foundation to finished home..." />
              <button className="primary-btn" onClick={generate} disabled={loading || prompt.trim().length < 8} style={{opacity:loading ? .7 : 1}}>
                {loading ? "✦  DIRECTOR IS CREATING STORYBOARD..." : "✦  GENERATE AI STORYBOARD"}
              </button>
              <button className="primary-btn" onClick={exportVideo} disabled={!storyboard || rendering} style={{marginTop:10,opacity:!storyboard || rendering ? .55 : 1,background:"#263a2b"}}>\n                {rendering ? "◌  RENDERING MP4... PLEASE WAIT" : "↓  EXPORT VIDEO · MP4"}\n              </button>\n              {error && <p role="alert" style={{color:"#fca5a5",fontSize:12,lineHeight:1.6,marginTop:10}}>{error}</p>}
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
              <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{["Gemini AI Director","Zod Storyboard Schema","Remotion Player","Motion for React","MP4 export · Remotion renderer"].map((item)=><span className="tag" key={item}>{item}</span>)}</div>
            </div>
          </aside>
        </div>
        <div className="footer-note">AI MOTION STUDIO · GEMINI STORYBOARD · PROCEDURAL SCENE ENGINE · SERVER-SIDE MP4 EXPORT.</div>
      </div>
    </main>
  );
}
