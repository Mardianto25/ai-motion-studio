import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { MotionScene } from "@/lib/storyboard/schema";
import { HouseBuildVisual } from "./HouseBuildVisual";

export type StoryProps = { title: string; subtitle: string; scenes?: MotionScene[] };

const palettes = [
  ["#0b1020", "#22d3ee", "#a3e635"], ["#101827", "#60a5fa", "#fbbf24"],
  ["#171426", "#c084fc", "#fb7185"], ["#10201d", "#34d399", "#a3e635"],
  ["#201a13", "#fbbf24", "#fb923c"], ["#171b2c", "#818cf8", "#67e8f9"]
];

export const StoryComposition: React.FC<StoryProps> = ({ title, subtitle, scenes = [] }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const safeScenes = scenes.length ? scenes : [{
    id: "intro", title, description: subtitle, visualDirection: subtitle,
    camera: "push-in" as const, motion: "rise" as const, durationSeconds: 8
  }];
  const durations = safeScenes.map((scene) => scene.durationSeconds * fps);
  const totalFrames = durations.reduce((sum, duration) => sum + duration, 0);
  let sceneIndex = 0;
  let sceneStart = 0;
  for (let index = 0; index < durations.length; index++) {
    if (frame < sceneStart + durations[index] || index === durations.length - 1) {
      sceneIndex = index;
      break;
    }
    sceneStart += durations[index];
  }
  const scene = safeScenes[sceneIndex];
  const projectText = [title, subtitle, ...safeScenes.flatMap((item) => [item.title, item.description, item.visualDirection])].join(" ").toLowerCase();
  const isHouseBuild = /house|home|construction|build|building|rumah|bangun|pembangunan|tanah kosong|fondasi|pondasi/.test(projectText);
  const localFrame = frame - sceneStart;
  const sceneFrames = durations[sceneIndex];
  const progress = interpolate(frame, [0, Math.max(1, totalFrames)], [0, 1], { extrapolateRight: "clamp" });
  const enter = interpolate(localFrame, [0, Math.min(26, sceneFrames / 2)], [0, 1], { extrapolateRight: "clamp" });
  const exit = interpolate(localFrame, [Math.max(0, sceneFrames - 12), sceneFrames], [1, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [background, accent, secondary] = palettes[sceneIndex % palettes.length];
  const movement = scene.motion === "slide-left" ? -34 : scene.motion === "slide-right" ? 34 : scene.motion === "rise" ? 42 : 0;
  const scale = scene.motion === "scale" || scene.motion === "reveal" ? interpolate(localFrame, [0, sceneFrames], [0.86, 1.08]) : 1;
  const cameraScale = scene.camera === "push-in" ? 1 + progress * 0.09 : scene.camera === "pull-out" ? 1.09 - progress * 0.09 : 1;
  const cameraX = scene.camera === "pan-left" ? -width * 0.025 * progress : scene.camera === "pan-right" ? width * 0.025 * progress : 0;
  const cameraY = scene.camera === "tilt-up" ? -height * 0.02 * progress : scene.camera === "tilt-down" ? height * 0.02 * progress : 0;
  const glow = interpolate(Math.sin(frame / 24), [-1, 1], [0.12, 0.32]);

  return (
    <AbsoluteFill style={{ backgroundColor: background, color: "#f4f7fb", overflow: "hidden", fontFamily: "Arial, sans-serif" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 72% 34%, ${accent}33, transparent 34%), radial-gradient(circle at 20% 80%, ${secondary}22, transparent 36%)`, transform: `scale(${cameraScale}) translate(${cameraX}px, ${cameraY}px)` }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.12, backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div style={{ position: "absolute", width: width * 0.43, height: width * 0.43, borderRadius: "50%", border: `1px solid ${accent}66`, right: -width * 0.08, top: height * 0.04, transform: `scale(${scale})`, boxShadow: `0 0 100px ${accent}${Math.round(glow * 100).toString(16).padStart(2, "0")}` }} />
      {isHouseBuild && <HouseBuildVisual sceneIndex={sceneIndex} sceneCount={safeScenes.length} accent={accent} secondary={secondary} />}
      <div style={{ position: "absolute", left: "9%", top: "15%", opacity: enter * exit, transform: `translateY(${(1 - enter) * 42 + movement * (1 - enter)}px)`, maxWidth: "78%" }}>
        <div style={{ color: accent, fontSize: width * 0.014, letterSpacing: ".24em", textTransform: "uppercase", marginBottom: 24 }}>AI MOTION STUDIO · SCENE {String(sceneIndex + 1).padStart(2, "0")}</div>
        <div style={{ fontSize: width * 0.058, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-.055em" }}>{scene.title}</div>
        <div style={{ color: "#aab6c9", fontSize: width * 0.021, marginTop: 22, lineHeight: 1.5 }}>{scene.description}</div>
        <div style={{ color: "#d0d8e6", fontSize: width * 0.015, marginTop: 20, lineHeight: 1.5 }}>{scene.visualDirection}</div>
      </div>
      <div style={{ position: "absolute", left: "9%", bottom: "12%", width: "82%", height: 3, background: "rgba(255,255,255,.12)", borderRadius: 10 }}>
        <div style={{ width: `${Math.min(100, progress * 100)}%`, height: "100%", background: accent, borderRadius: 10 }} />
      </div>
      <div style={{ position: "absolute", right: "9%", bottom: "7%", color: "#8390a5", fontSize: width * 0.012, letterSpacing: ".14em" }}>SCENE {sceneIndex + 1}/{safeScenes.length} · FRAME {String(frame).padStart(3, "0")}</div>
    </AbsoluteFill>
  );
};
