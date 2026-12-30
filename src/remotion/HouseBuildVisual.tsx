import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

type Props = { sceneIndex: number; sceneCount: number; accent: string; secondary: string };

export const HouseBuildVisual: React.FC<Props> = ({ sceneIndex, sceneCount, accent, secondary }) => {
  const frame = useCurrentFrame();
  const phase = interpolate(sceneIndex + interpolate(frame, [0, 90], [0, 0.85], { extrapolateRight: "clamp" }), [0, Math.max(1, sceneCount - 1)], [0, 1], { extrapolateRight: "clamp" });
  const foundation = interpolate(phase, [0.08, 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walls = interpolate(phase, [0.28, 0.62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const roof = interpolate(phase, [0.55, 0.78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finish = interpolate(phase, [0.76, 0.96], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wallHeight = 210 * walls;
  const roofLift = (1 - roof) * 75;
  const machineOpacity = interpolate(phase, [0.45, 0.7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg viewBox="0 0 900 620" role="img" aria-label="Tahapan pembangunan rumah dari lahan kosong hingga rumah selesai" style={{ position: "absolute", width: "54%", height: "76%", right: "5%", bottom: "8%", overflow: "visible" }}>
      <defs>
        <linearGradient id="buildSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a5d8ed"/><stop offset="1" stopColor="#e5f1df"/></linearGradient>
        <linearGradient id="buildWall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8e8ca"/><stop offset="1" stopColor="#d6b995"/></linearGradient>
        <linearGradient id="buildGround" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#86a96a"/><stop offset="1" stopColor="#476b4c"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="900" height="620" rx="28" fill="url(#buildSky)"/>
      <circle cx="730" cy="105" r="48" fill="#fff1b8" opacity=".9"/>
      <path d="M0 355 Q180 300 340 350 T900 335 V620 H0Z" fill="#9dbb83"/>
      <path d="M0 440 Q240 395 460 430 T900 410 V620 H0Z" fill="url(#buildGround)"/>
      <path d="M0 505 L900 470 L900 620 L0 620Z" fill="#9b9b8b" opacity=".65"/>
      <path d="M80 500 L790 475" stroke="#e8dfc8" strokeWidth="5" strokeDasharray="24 18" opacity=".7"/>
      <g opacity=".8"><path d="M110 350 l-22 -70 h44z" fill="#507b50"/><rect x="105" y="350" width="10" height="40" fill="#72553c"/><path d="M810 335 l-30 -90 h60z" fill="#507b50"/><rect x="805" y="335" width="10" height="48" fill="#72553c"/></g>
      <ellipse cx="465" cy="475" rx="275" ry="35" fill="#243b31" opacity=".22"/>
      <g opacity={foundation}>
        <path d="M225 440 L390 375 L700 390 L540 465Z" fill="#b7b9b6" stroke="#777e7b" strokeWidth="5"/>
        <path d="M225 440 L225 465 L540 490 L540 465Z" fill="#858d89"/>
        <path d="M540 465 L700 390 L700 415 L540 490Z" fill="#6f7974"/>
        <path d="M250 430 L395 374 L670 390" fill="none" stroke="#e4e6df" strokeWidth="7" strokeDasharray="12 9"/>
      </g>
      <g opacity={walls}>
        <path d={`M270 425 L270 ${425-wallHeight} L570 ${425-wallHeight} L570 455Z`} fill="url(#buildWall)" stroke="#9c8062" strokeWidth="5"/>
        <path d={`M570 455 L700 ${390-wallHeight} L700 390 L570 455Z`} fill="#c8ad8b" stroke="#92795f" strokeWidth="5"/>
        <path d={`M270 ${425-wallHeight} L400 ${360-wallHeight} L700 ${390-wallHeight} L570 ${455-wallHeight}Z`} fill="#f3dfbf" opacity=".8"/>
        <g opacity={finish}><rect x="325" y={330-wallHeight+210} width="58" height="82" fill="#81a6b3" stroke="#fff0d5" strokeWidth="9"/><rect x="455" y={330-wallHeight+210} width="58" height="82" fill="#81a6b3" stroke="#fff0d5" strokeWidth="9"/><rect x="590" y="365" width="54" height="90" fill="#765b48" stroke="#f5dfbd" strokeWidth="7"/></g>
      </g>
      <g opacity={roof} transform={`translate(0 ${roofLift})`}>
        <path d="M240 295 L405 205 L735 235 L570 330Z" fill="#a94f42" stroke="#6e3935" strokeWidth="7"/>
        <path d="M405 205 L570 330 L735 235 L575 160Z" fill="#c56a53" stroke="#6e3935" strokeWidth="7"/>
        <path d="M240 295 L405 205 L575 160 L410 255Z" fill="#d17b5e"/>
        <path d="M405 205 L575 160" stroke="#f0a083" strokeWidth="5"/>
      </g>
      <g opacity={machineOpacity}>
        <path d="M80 430 L160 430 L180 455 L65 455Z" fill="#e0a52e"/><rect x="105" y="390" width="55" height="42" rx="6" fill="#eab63f"/><path d="M150 395 L205 350 L230 360 L175 415Z" fill="#d89b27" stroke="#805e24" strokeWidth="7"/><path d="M225 358 L245 385 L235 395 L210 368Z" fill="#805e24"/><circle cx="95" cy="454" r="15" fill="#263238"/><circle cx="160" cy="454" r="15" fill="#263238"/><rect x="115" y="397" width="25" height="20" fill="#91b9c4"/>
      </g>
      <g opacity={finish}>
        <path d="M190 460 Q205 390 220 460" fill="#5d8a54"/><circle cx="205" cy="400" r="32" fill="#6f9b61"/><path d="M750 455 Q770 380 790 455" fill="#5d8a54"/><circle cx="770" cy="390" r="38" fill="#6f9b61"/>
        <path d="M350 495 L650 480" stroke="#d6c4a2" strokeWidth="16" strokeLinecap="round"/>
      </g>
      <text x="38" y="58" fill="#34505a" fontSize="20" fontWeight="700" letterSpacing="3">BUILD TIMELINE</text>
      <text x="38" y="88" fill="#48616a" fontSize="14">EMPTY LAND → DREAM HOME</text>
      <rect x="38" y="545" width="824" height="8" rx="4" fill="#ffffff" opacity=".55"/>
      <rect x="38" y="545" width={824 * phase} height="8" rx="4" fill={accent}/>
      <text x="38" y="580" fill="#34505a" fontSize="16" fontWeight="700">{phase < .18 ? "SITE PREPARATION" : phase < .42 ? "FOUNDATION" : phase < .68 ? "WALL CONSTRUCTION" : phase < .88 ? "ROOF INSTALLATION" : "FINISHING & LANDSCAPING"}</text>
      <circle cx="825" cy="65" r="8" fill={secondary}/>
    </svg>
  );
};
