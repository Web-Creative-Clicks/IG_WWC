import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Img,
  Audio,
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

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: "350px", zIndex: 10 }}>
      <div style={{ 
         fontSize: 60, 
         fontWeight: 900, 
         whiteSpace: "pre-wrap", 
         textAlign: "center",
         textTransform: "uppercase",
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


const PhoneMockup: React.FC<{ 
  image: string; 
  label: string; 
  labelColor: string;
  isSlow?: boolean;
}> = ({ image, label, labelColor, isSlow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 12 },
  });

  const spinnerRotation = interpolate(frame, [0, 120], [0, 360]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      transform: `scale(${entrance})`,
    }}>
      <div style={{
        width: '85%',
        height: '80%',
        borderRadius: '40px',
        border: '8px solid #333',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
      }}>
        <Img 
          src={staticFile(image)} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
        />
        {isSlow && (
          <AbsoluteFill style={{ 
            backgroundColor: 'rgba(0,0,0,0.4)', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center' 
          }}>
             <div style={{
                width: '100px',
                height: '100px',
                border: '10px solid rgba(255,255,255,0.2)',
                borderTop: '10px solid #fff',
                borderRadius: '50%',
                transform: `rotate(${spinnerRotation}deg)`
             }} />
          </AbsoluteFill>
        )}
      </div>
      <h2 style={{ 
        color: labelColor, 
        fontSize: '48px', 
        marginTop: '30px', 
        fontWeight: 800,
        textShadow: '0 0 15px rgba(0,0,0,0.5)'
      }}>
        {label}
      </h2>
    </div>
  );
};

export const SpeedComparison: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timing
  const hookEnd = 90; // 3s
  const painEnd = 300; // 10s
  const solutionEnd = 600; // 20s
  const ctaEnd = 900; // 30s

  const painTransition = spring({
     frame: frame - hookEnd,
     fps,
     config: { damping: 20 }
  });

  const solutionTransition = spring({
     frame: frame - painEnd,
     fps,
     config: { damping: 20 }
  });

  const ctaTransition = spring({
     frame: frame - solutionEnd,
     fps,
     config: { damping: 20 }
  });

  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender());

  const fetchCaptions = useCallback(async () => {
    try {
      const response = await fetch(staticFile("assets/speed_comparison_captions.json"));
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

  if (!captions) return null;

  return (
    <AbsoluteFill style={{ backgroundColor: '#050505', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif' }}>

      
      {/* Background Subtle Gradient */}
      <AbsoluteFill style={{ 
        background: 'radial-gradient(circle at top right, #111 0%, #000 100%)',
      }} />

      {/* SCENE 1: THE HOOK (0-3s) */}
      <Sequence from={0} durationInFrames={hookEnd}>
        <AbsoluteFill style={{ 
          display: 'flex', 
          flexDirection: 'row',
          opacity: 1 - painTransition,
          transform: `scale(${1 - 0.1 * painTransition})`
        }}>
          <div style={{ flex: 1, backgroundColor: '#111', borderRight: '2px solid rgba(255,255,255,0.1)' }}>
             <PhoneMockup image="assets/slow_phone.png" label="SLOW..." labelColor="#ef4444" isSlow />
          </div>
          <div style={{ flex: 1, backgroundColor: '#0a0a0a' }}>
             <PhoneMockup image="assets/fast_phone.png" label="INSTANT! ✅" labelColor="#22c55e" />
          </div>
          
          {/* Overlay Text for Hook */}
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', top: '10%' }}>
             <div style={{ 
                backgroundColor: '#000', 
                padding: '20px 40px', 
                border: '1px solid #333', 
                borderRadius: '20px',
                textAlign: 'center',
                boxShadow: '0 10px 40px rgba(0,0,0,0.8)'
             }}>
                <h1 style={{ fontSize: '40px', fontWeight: 900, color: '#fff', margin: 0 }}>
                  Did you know?
                </h1>
                <p style={{ fontSize: '24px', color: '#aaa', marginTop: '10px' }}>
                  53% leave after 3s
                </p>
             </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 2: THE PAIN (3-10s) */}
      <Sequence from={hookEnd} durationInFrames={painEnd - hookEnd}>
        <AbsoluteFill style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          backgroundColor: '#000',
          opacity: 1 - solutionTransition,
          transform: `scale(${interpolate(painTransition, [0, 1], [0.9, 1])})`
        }}>
           <div style={{ textAlign: 'center', padding: '60px' }}>
              <h1 style={{ 
                fontSize: '120px', 
                fontWeight: 900, 
                color: '#ef4444', 
                letterSpacing: '-5px',
                marginBottom: '20px'
              }}>
                3 SECONDS
              </h1>
              <div style={{ 
                fontSize: '160px', 
                fontWeight: 900, 
                background: 'linear-gradient(to right, #ef4444, #b91c1c)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '40px'
              }}>
                = LOSS
              </div>
              <p style={{ fontSize: '36px', color: '#888', lineHeight: '1.4' }}>
                Your visitors are becoming <br />
                <span style={{ color: '#fff', fontWeight: 700 }}>competitor's customers.</span>
              </p>
           </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 3: THE SOLUTION (10-20s) */}
      <Sequence from={painEnd} durationInFrames={solutionEnd - painEnd}>
        <AbsoluteFill style={{ 
          background: 'linear-gradient(135deg, #0f172a 0%, #020617 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 1 - ctaTransition,
          transform: `scale(${interpolate(solutionTransition, [0, 1], [0.9, 1])})`
        }}>
           <Img 
            src={staticFile('assets/server_icon.png')} 
            style={{ width: '400px', marginBottom: '40px' }} 
           />
           <h1 style={{ fontSize: '70px', fontWeight: 800, textAlign: 'center', marginBottom: '40px' }}>
              The Fix? <br />
              <span style={{ color: '#38bdf8' }}>Optimisation.</span>
           </h1>
           <div style={{ display: 'flex', gap: '30px' }}>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '20px 40px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.1)' }}>
                 <p style={{ fontSize: '30px', fontWeight: 700, margin: 0 }}>WebP Images</p>
              </div>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '20px 40px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.1)' }}>
                 <p style={{ fontSize: '30px', fontWeight: 700, margin: 0 }}>CDN in Morocco</p>
              </div>
           </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 4: CTA (20-30s) */}
      <Sequence from={solutionEnd} durationInFrames={ctaEnd - solutionEnd}>
        <AbsoluteFill style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          backgroundColor: '#000',
          transform: `scale(${interpolate(ctaTransition, [0, 1], [0.9, 1])})`,
          opacity: ctaTransition
        }}>
           <Img 
             src={staticFile('assets/web-creative-click1-white.png')}
             style={{
               width: '350px',
               objectFit: 'contain',
               marginBottom: '60px',
               filter: 'drop-shadow(0 10px 20px rgba(255,255,255,0.1))'
             }}
           />

           <h1 style={{ fontSize: '60px', fontWeight: 800, textAlign: 'center', lineHeight: '1.2' }}>
              Stop losing customers <br />
              to high latency.
           </h1>
           
           <div style={{ 
             marginTop: '60px',
             padding: '30px 60px',
             backgroundColor: '#22c55e',
             borderRadius: '100px',
             boxShadow: '0 10px 30px rgba(34, 197, 94, 0.4)',
             transform: `scale(${1 + 0.05 * Math.sin(frame / 5)})`
           }}>
              <span style={{ fontSize: '40px', fontWeight: 900 }}>Comment "SPEED"</span>
           </div>
           
           <p style={{ fontSize: '24px', color: '#666', marginTop: '40px' }}>
              Free Performance Audit
           </p>
        </AbsoluteFill>
      </Sequence>

      {/* AUDIO AND CAPTIONS */}
      {captions.length > 0 && <Audio src={staticFile('assets/speed_comparison_vo.mp3')} />}
      {pages.map((page, index) => {
        const nextPage = pages[index + 1] ?? null;
        const startFrame = (page.startMs / 1000) * fps;
        const endFrame = Math.min(
          nextPage ? (nextPage.startMs / 1000) * fps : Infinity,
          startFrame + (1500 / 1000) * fps,
        );
        const durationInFrames = Math.max(0, endFrame - startFrame);

        if (durationInFrames <= 0) return null;

        return (
          <Sequence key={`caption-${index}`} from={Math.floor(startFrame)} durationInFrames={Math.ceil(durationInFrames)}>
            <CaptionPage page={page} />
          </Sequence>
        );
      })}

    </AbsoluteFill>
  );
};

