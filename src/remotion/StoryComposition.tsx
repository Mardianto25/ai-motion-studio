import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { motionEase } from "./motion-utils";

export type StoryProps = { title: string; subtitle: string };

export const StoryComposition: React.FC<StoryProps> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const progress = frame / (fps * 8);
  const intro = interpolate(frame, [0, 24], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [0, 28], [48, 0], { extrapolateRight: "clamp", easing: motionEase });
  const glow = interpolate(Math.sin(frame / 24), [-1, 1], [0.12, 0.34]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1020", color: "#f4f7fb", overflow: "hidden", fontFamily: "Arial, sans-serif" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 72% 34%, rgba(34,211,238,.22), transparent 34%), radial-gradient(circle at 20% 80%, rgba(163,230,53,.13), transparent 36%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.13, backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div style={{ position: "absolute", width: width * .42, height: width * .42, borderRadius: "50%", border: "1px solid rgba(103,232,249,.24)", right: -width * .08, top: height * .04, transform: `scale(${.82 + progress * .12})`, boxShadow: `0 0 90px rgba(103,232,249,${glow})` }} />
      <div style={{ position: "absolute", left: "9%", top: "17%", opacity: intro, transform: `translateY(${titleY}px)`, maxWidth: "78%" }}>
        <div style={{ color: "#a3e635", fontSize: width * .014, letterSpacing: ".24em", textTransform: "uppercase", marginBottom: 24 }}>AI MOTION STUDIO · SCENE 01</div>
        <div style={{ fontSize: width * .064, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-.055em", maxWidth: "100%" }}>{title}</div>
        <div style={{ color: "#aab6c9", fontSize: width * .022, marginTop: 24, lineHeight: 1.5 }}>{subtitle}</div>
      </div>
      <div style={{ position: "absolute", left: "9%", bottom: "12%", width: "82%", height: 3, background: "rgba(255,255,255,.12)", borderRadius: 10 }}>
        <div style={{ width: `${Math.min(100, progress * 100)}%`, height: "100%", background: "#a3e635", borderRadius: 10 }} />
      </div>
      <div style={{ position: "absolute", right: "9%", bottom: "7%", color: "#8390a5", fontSize: width * .012, letterSpacing: ".14em" }}>FRAME {String(frame).padStart(3, "0")}</div>
    </AbsoluteFill>
  );
};