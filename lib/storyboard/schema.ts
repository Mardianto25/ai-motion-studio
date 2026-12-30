import { z } from "zod";

export const MotionSceneSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  visualDirection: z.string().min(1).max(500),
  camera: z.enum(["static", "push-in", "pull-out", "pan-left", "pan-right", "tilt-up", "tilt-down", "tracking"]),
  motion: z.enum(["fade", "rise", "slide-left", "slide-right", "scale", "parallax", "orbit", "reveal"]),
  durationSeconds: z.number().int().min(2).max(15)
});

export const StoryboardSchema = z.object({
  title: z.string().min(1).max(120),
  summary: z.string().min(1).max(500),
  style: z.string().min(1).max(120),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]),
  scenes: z.array(MotionSceneSchema).min(3).max(8)
});

export type MotionScene = z.infer<typeof MotionSceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;
