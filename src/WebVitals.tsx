import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Audio,
  staticFile,
} from 'remotion';
import { useState, useEffect, useCallback, useMemo } from "react";
import { useDelayRender } from "remotion";
import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption, TikTokPage } from "@remotion/captions";

const HIGHLIGHT_COLOR = "#facc15";

const CaptionPage: React.FC<{ page: TikTokPage }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentTimeMs = (frame / fps) * 1000;
  const absoluteTimeMs = page.startMs + currentTimeMs;

  // Detect if text contains Arabic characters for RTL support
  const hasArabic = page.tokens.some(token =>
    /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(token.text)
  );

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: "20%", zIndex: 10, alignContent: "flex-end", flexWrap: "wrap", display: "flex", flexDirection: "column-reverse", direction: hasArabic ? "rtl" : "ltr" }}>
      <div style={{
         fontSize: 60,
         fontWeight: 900,
         whiteSpace: "pre-wrap",
         textAlign: "center",
         textShadow: '0 5px 20px rgba(0,0,0,0.8)',
         width: '80%',
      }}>
        {page.tokens.map((token) => {
          const isActive = token.fromMs <= absoluteTimeMs && token.toMs > absoluteTimeMs;
          return (
            <span
              key={token.fromMs}
              style={{
                 color: isActive ? HIGHLIGHT_COLOR : "white",
                 display: "inline-block",
                 margin: "0 10px",
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const WebVitals: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender());

  const fetchCaptions = useCallback(async () => {
    try {
      const response = await fetch(staticFile("assets/web_vitals_captions.json"));
      if (!response.ok) throw new Error("Captions not found");
      const data = await response.json();
      setCaptions(data);
      continueRender(handle);
    } catch (e) {
      console.warn("Captions not found or failed to load", e);
      setCaptions([]);
      continueRender(handle);
    }
  }, [continueRender, handle]);

  useEffect(() => {
    fetchCaptions();
  }, [fetchCaptions]);

  const { pages } = useMemo(() => {
    if (!captions || captions.length === 0) return { pages: [] };
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: 1500,
    });
  }, [captions]);

  const backgroundColor = interpolate(
    Math.sin(frame / 30),
    [-1, 1],
    [0, 20]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#050505', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Background Subtle Gradient */}
      <AbsoluteFill style={{ 
        background: `radial-gradient(circle at center, rgb(${backgroundColor}, ${backgroundColor}, ${backgroundColor}) 0%, #000 100%)`,
      }} />

      {/* Basic animated circles for visual interest */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
         <div style={{
           width: '500px',
           height: '500px',
           borderRadius: '50%',
           border: '2px dashed rgba(255,255,255,0.1)',
           transform: `rotate(${frame * 0.5}deg)`,
           position: 'absolute'
         }} />
         <div style={{
           width: '400px',
           height: '400px',
           borderRadius: '50%',
           border: '2px solid rgba(250, 204, 21, 0.05)',
           transform: `rotate(${-frame * 0.3}deg)`,
           position: 'absolute'
         }} />
         
         {/* Animated title */}
         <div style={{
           transform: `scale(${spring({ fps, frame: frame % (fps * 10), config: { damping: 12 } })})`,
           opacity: interpolate(Math.sin(frame / 20), [-1, 1], [0.5, 1])
         }}>
           <h1 style={{
             fontSize: '80px',
             fontWeight: 900,
             color: '#38bdf8',
             textAlign: 'center',
             textShadow: '0 0 40px rgba(56, 189, 248, 0.3)',
             marginBottom: '20vh'
           }}>
             WEB VITALS
           </h1>
         </div>
      </AbsoluteFill>

      {/* AUDIO AND CAPTIONS */}
      {captions && captions.length > 0 && <Audio src={staticFile('assets/web_vitals_vo.mp3')} />}
      {captions && pages.map((page, index) => {
        const nextPage = pages[index + 1] ?? null;
        const startFrame = (page.startMs / 1000) * fps;
        const endFrame = Math.min(
          nextPage ? (nextPage.startMs / 1000) * fps : Infinity,
          startFrame + (1500 / 1000) * fps,
        );
        const durationInFramesPage = Math.max(0, endFrame - startFrame);

        if (durationInFramesPage <= 0) return null;

        return (
          <Sequence key={`caption-${index}`} from={Math.floor(startFrame)} durationInFrames={Math.ceil(durationInFramesPage)}>
            <CaptionPage page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
