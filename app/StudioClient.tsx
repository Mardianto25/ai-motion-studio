"use client";

import { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { motion } from "motion/react";
import { StoryComposition } from "@/src/remotion/StoryComposition";

const defaultPrompt = "A cinematic motion graphic introducing a new creative studio. Dark canvas, glowing geometric shapes, bold typography, smooth camera movement.";

function makeStoryboard(prompt: string) {
  const short = prompt.trim().replace(/[.!?]+$/, "");
  return [
    { title: "Opening frame", desc: `Establish the visual world for: ${short || "your idea"}.`, time: "0:00–0:03" },
    { title: "Main movement", desc: "Introduce the main subject with a smooth reveal and layered motion.", time: "0:03–0:06" },
    { title: "Closing beat", desc: "Resolve the composition with a clear title and final visual accent.", time: "0:06–0:08" }
  ];
}

export default function StudioClient() {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [title, setTitle] = useState("Ideas in Motion");
  const [subtitle, setSubtitle] = useState("From a simple prompt to a moving story.");
  const [generated, setGenerated] = useState(false);
  const scenes = useMemo(() => makeStoryboard(prompt), [prompt]);

  const generate = () => {
    const clean = prompt.trim();
    if (!clean) return;
    const words = clean.split(/\\s+/).slice(0, 7).join(" ");
    setTitle(words.length > 34 ? words.slice(0, 31) + "…" : words);
    setSubtitle("A first motion concept generated from your prompt.");
    setGenerated(true);
  };

  return (
    <main className="studio">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">M</div><span>AI MOTION STUDIO</span></div>
        <div className="top-meta">FOUNDATION BUILD <span style={{color:"#a3e635"}}>· V0.1</span></div>
      </header>
      <div className="workspace">
        <div className="eyebrow">Creative automation workspace</div>
        <h1>Make ideas move.</h1>
        <p className="subtitle">Describe a scene, shape the motion, and preview your first animated concept. This foundation uses a deterministic storyboard and a frame-accurate Remotion composition.</p>
        <div className="grid">
          <section className="panel">
            <div className="panel-head"><span><i className="dot" />LIVE CANVAS</span><span className="tag">1920 × 1080 · 30 FPS</span></div>
            <div className="preview-wrap">
              <div className="preview-frame">
                <Player component={StoryComposition} inputProps={{title, subtitle}} durationInFrames={240} compositionWidth={1920} compositionHeight={1080} fps={30} style={{width:"100%",height:"100%"}} controls autoPlay loop />
              </div>
              <div className="preview-controls"><span>REMOTION PLAYER</span><span>8.0 SECONDS</span><span>{generated ? "PROMPT UPDATED" : "DEMO COMPOSITION"}</span></div>
            </div>
            <div className="prompt-area">
              <label htmlFor="prompt">Describe your animation</label>
              <textarea id="prompt" className="prompt-input" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Example: A house rises from an empty plot of land, from foundation to finished home..." />
              <button className="primary-btn" onClick={generate}>✦ &nbsp; GENERATE MOTION CONCEPT</button>
            </div>
          </section>
          <aside className="panel">
            <div className="panel-head"><span>STORYBOARD</span><span className="tag">{scenes.length} SCENES</span></div>
            <div className="section" style={{borderTop:0}}>
              <div className="field-label">Generation status</div>
              <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:generated?"#a3e635":"#67e8f9"}}>
                <span className="dot" style={{background:generated?"#a3e635":"#67e8f9"}} />{generated ? "Concept updated locally" : "Ready for your prompt"}
              </motion.div>
            </div>
            <div className="section">
              <div className="field-label">Scene breakdown</div>
              {scenes.map((scene,index) => (
                <motion.div className="scene" key={scene.title} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} transition={{delay:index*.06}}>
                  <div className="scene-num">0{index+1}</div>
                  <div style={{flex:1}}><div className="scene-title">{scene.title}</div><div className="scene-desc">{scene.desc}</div><div style={{marginTop:8}}><span className="tag">{scene.time}</span></div></div>
                </motion.div>
              ))}
            </div>
            <div className="section">
              <div className="field-label">Engine modules</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{["Remotion Player","Motion for React","Storyboard schema","Scene timeline","MP4 renderer · next"].map((item)=><span className="tag" key={item}>{item}</span>)}</div>
            </div>
          </aside>
        </div>
        <div className="footer-note">V0.1 FOUNDATION · PROMPT-TO-CONCEPT IS CURRENTLY LOCAL/DETERMINISTIC. AI PROVIDER AND SERVER RENDERING WILL BE ADDED IN THE NEXT MILESTONE.</div>
      </div>
    </main>
  );
}