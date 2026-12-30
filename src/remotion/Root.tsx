import React from "react";
import { Composition } from "remotion";
import { StoryComposition } from "./StoryComposition";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MotionDemo"
      component={StoryComposition}
      durationInFrames={240}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ title: "Ideas in Motion", subtitle: "From a simple prompt to a moving story." }}
    />
  </>
);