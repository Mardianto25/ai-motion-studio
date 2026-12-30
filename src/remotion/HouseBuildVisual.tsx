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
  const bucketSwing = Math.sin(frame / 13) * 12;
  const craneLift = interpolate(phase, [0.35, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scaffoldOpacity = walls * (1 - finish * 0.8);

  return (
    <svg viewBox="0 0 900 620" role="img" aria-label="Animasi tahapan pembangunan rumah dengan alat berat, pekerja, material, pondasi, dinding dan atap" style={{ position: "absolute", width: "54%", height: "76%", right: "5%", bottom: "8%", overflow: "visible" }}>
      <defs>
        <linearGradient id="buildSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a5d8ed"/><stop offset="1" stopColor="#e5f1df"/></linearGradient>
        <linearGradient id="buildWall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8e8ca"/><stop offset="1" stopColor="#d6b995"/></linearGradient>
        <linearGradient id="buildGround" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#86a96a"/><stop offset="1" stopColor="#476b4c"/></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d8f5ff"/><stop offset="1" stopColor="#4d8298"/></linearGradient>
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
        <path d="M280 435 L395 390 L640 403" fill="none" stroke="#5e6662" strokeWidth="3" strokeDasharray="7 7"/>
      </g>
      <g opacity={walls}>
        <path d={`M270 425 L270 ${425-wallHeight} L570 ${425-wallHeight} L570 455Z`} fill="url(#buildWall)" stroke="#9c8062" strokeWidth="5"/>
        <path d={`M570 455 L700 ${390-wallHeight} L700 390 L570 455Z`} fill="#c8ad8b" stroke="#92795f" strokeWidth="5"/>
        <path d={`M270 ${425-wallHeight} L400 ${360-wallHeight} L700 ${390-wallHeight} L570 ${455-wallHeight}Z`} fill="#f3dfbf" opacity=".8"/>
        <g opacity={finish}>
          <rect x="325" y="332" width="58" height="82" fill="url(#glass)" stroke="#fff0d5" strokeWidth="9"/>
          <path d="M354 336 V410 M330 373 H378" stroke="#fff0d5" strokeWidth="5"/>
          <rect x="455" y="332" width="58" height="82" fill="url(#glass)" stroke="#fff0d5" strokeWidth="9"/>
          <path d="M484 336 V410 M460 373 H508" stroke="#fff0d5" strokeWidth="5"/>
          <rect x="590" y="365" width="54" height="90" fill="#765b48" stroke="#f5dfbd" strokeWidth="7"/>
          <circle cx="631" cy="412" r="3" fill="#f8d98d"/>
        </g>
        <g opacity={scaffoldOpacity} stroke="#526b70" strokeWidth="6" fill="none">
          <path d="M245 430 V270 M225 430 H280 M225 350 H280 M225 280 H280 M225 280 L280 350 L225 430 M280 280 L225 350 L280 430"/>
          <path d="M700 405 V250 M680 405 H735 M680 325 H735 M680 250 H735 M680 250 L735 325 L680 405 M735 250 L680 325 L735 405"/>
        </g>
      </g>
      <g opacity={roof} transform={`translate(0 ${roofLift})`}>
        <path d="M240 295 L405 205 L735 235 L570 330Z" fill="#a94f42" stroke="#6e3935" strokeWidth="7"/>
        <path d="M405 205 L570 330 L735 235 L575 160Z" fill="#c56a53" stroke="#6e3935" strokeWidth="7"/>
        <path d="M240 295 L405 205 L575 160 L410 255Z" fill="#d17b5e"/>
        <path d="M405 205 L575 160" stroke="#f0a083" strokeWidth="5"/>
        <path d="M280 280 L420 205 M320 300 L460 225 M365 315 L505 240 M410 325 L550 250" stroke="#e69b7c" strokeWidth="4" opacity=".7"/>
      </g>
      <g opacity={machineOpacity}>
        <path d="M65 447 Q70 425 95 425 H155 Q180 425 184 448 L176 461 H75Z" fill="#263238"/>
        <circle cx="93" cy="446" r="13" fill="#66747a"/><circle cx="153" cy="446" r="13" fill="#66747a"/>
        <path d="M88 422 L105 390 H153 L170 422Z" fill="#eab63f" stroke="#805e24" strokeWidth="5"/>
        <path d="M110 398 H145 L155 418 H102Z" fill="#91b9c4"/>
        <path d="M155 398 L190 355 L211 365 L180 415Z" fill="#d89b27" stroke="#805e24" strokeWidth="7" strokeLinejoin="round"/>
        <g transform={`rotate(${bucketSwing} 205 360)`}>
          <path d="M195 360 L225 330 L241 343 L222 375Z" fill="#d89b27" stroke="#805e24" strokeWidth="7"/>
          <path d="M224 368 L245 382 L230 402 L215 389Z" fill="#805e24" stroke="#624719" strokeWidth="4"/>
        </g>
      </g>
      <g opacity={craneLift}>
        <path d="M760 390 V135 M745 390 H780 M760 135 L680 155 M760 135 L850 145" stroke="#d39b36" strokeWidth="9" fill="none"/>
        <path d="M680 155 L680 260" stroke="#6d7071" strokeWidth="3" strokeDasharray="7 5"/>
        <path d={`M665 ${260 + (1-craneLift)*90} H695 L690 ${280 + (1-craneLift)*90} H670Z`} fill="#a5a8a8" stroke="#646b70" strokeWidth="3"/>
        <path d="M760 135 L760 115" stroke="#d39b36" strokeWidth="5"/>
        <circle cx="760" cy="135" r="11" fill="#f0bd54" stroke="#805e24" strokeWidth="4"/>
      </g>
      <g opacity={interpolate(phase, [0.22, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <rect x="115" y="470" width="70" height="24" rx="3" fill="#b96d43"/><path d="M115 478 H185 M115 486 H185" stroke="#e5a47c" strokeWidth="3"/>
        <rect x="185" y="462" width="58" height="20" rx="3" fill="#c47b4d"/><path d="M185 472 H243" stroke="#e5a47c" strokeWidth="3"/>
      </g>
      <g opacity={interpolate(phase, [0.34, 0.58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <circle cx="735" cy="430" r="10" fill="#f0bd54"/><path d="M735 440 L735 470 M735 448 L720 460 M735 448 L748 458 M735 470 L723 490 M735 470 L747 490" stroke="#244b69" strokeWidth="8" strokeLinecap="round"/>
        <path d="M724 429 Q735 414 746 429Z" fill="#e8a52e"/>
      </g>
      <g opacity={finish}>
        <path d="M190 460 Q205 390 220 460" fill="#5d8a54"/><circle cx="205" cy="400" r="32" fill="#6f9b61"/><path d="M750 455 Q770 380 790 455" fill="#5d8a54"/><circle cx="770" cy="390" r="38" fill="#6f9b61"/>
        <path d="M350 495 L650 480" stroke="#d6c4a2" strokeWidth="16" strokeLinecap="round"/>
        <path d="M360 493 L645 480" stroke="#f5e5c8" strokeWidth="3" strokeDasharray="13 9"/>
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
