import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import React from "react";

// Helper for a cinematic image with pan/zoom and fade effects
const CinematicShot: React.FC<{
  src: string;
  duration: number;
  zoomIn?: boolean;
  blur?: boolean;
}> = ({ src, duration, zoomIn = true, blur = false }) => {
  const frame = useCurrentFrame();
  
  // Fade in at start, fade out at end (10 frames)
  const opacity = interpolate(
    frame,
    [0, 10, duration - 10, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Slow zoom effect
  const startScale = zoomIn ? 1 : 1.1;
  const endScale = zoomIn ? 1.1 : 1;
  const scale = interpolate(frame, [0, duration], [startScale, endScale], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: "black" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: blur ? "blur(30px) brightness(0.4)" : "brightness(0.5)",
        }}
      />
    </AbsoluteFill>
  );
};

// Reusable text component
const CinematicText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entranceOpacity = interpolate(frame - delay, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const textTranslate = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12 },
  });

  const translateY = interpolate(textTranslate, [0, 1], [50, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: "15%",
        left: "0",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        opacity: entranceOpacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <h1
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "90px",
          color: "#ffffff",
          margin: 0,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          textAlign: "center",
          maxWidth: "80%",
          lineHeight: "1.1",
        }}
      >
        {text}
      </h1>
    </div>
  );
};

export const PromoVideo: React.FC = () => {
  // VoiceOver timings mapped to 30fps frames:
  const tBuild = 136;
  const tTurn = 189;
  const tWeb = 317;
  const tMobile = 354;
  const tSeo = 406;
  const tAi = 471;
  const tGrow = 555;
  const tStart = 660;
  
  const end = 760;
  const overlap = 10;

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Audio src={staticFile("promo/promo_vo.mp3")} volume={0.8} />
      
      <Sequence from={0} durationInFrames={tBuild + overlap}>
        <CinematicShot src="promo/scene1_struggle.png" duration={tBuild + overlap} />
      </Sequence>

      <Sequence from={tBuild} durationInFrames={tTurn - tBuild + overlap}>
        <CinematicShot src="promo/scene2_modern_ui.png" duration={tTurn - tBuild + overlap} zoomIn={false} />
        <CinematicText text="Build your digital presence" delay={10} />
      </Sequence>

      <Sequence from={tTurn} durationInFrames={tWeb - tTurn + overlap}>
        <CinematicShot src="promo/scene3_developers.png" duration={tWeb - tTurn + overlap} />
        <CinematicText text="Turn visitors into clients" delay={10} />
      </Sequence>

      <Sequence from={tWeb} durationInFrames={tMobile - tWeb + overlap}>
        <CinematicShot src="promo/scene4_fast_loading.png" duration={tMobile - tWeb + overlap} zoomIn={false} />
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            <h1 style={{ fontFamily: "Inter, sans-serif", fontSize: "160px", color: "#fff", fontWeight: 800, letterSpacing: "-0.04em" }}>Web.</h1>
        </AbsoluteFill>
      </Sequence>

      <Sequence from={tMobile} durationInFrames={tAi - tMobile + overlap}>
        <CinematicShot src="promo/scene5_seo.png" duration={tAi - tMobile + overlap} />
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: '40px' }}>
            <h1 style={{ fontFamily: "Inter, sans-serif", fontSize: "150px", color: "#fff", fontWeight: 800, letterSpacing: "-0.04em" }}>Mobile.</h1>
            <h1 style={{ fontFamily: "Inter, sans-serif", fontSize: "150px", color: "#fff", fontWeight: 800, letterSpacing: "-0.04em", opacity: interpolate(useCurrentFrame(), [tSeo - tMobile, tSeo - tMobile + 10], [0,1], {extrapolateRight: "clamp", extrapolateLeft: "clamp"}) }}>SEO.</h1>
        </AbsoluteFill>
      </Sequence>

      <Sequence from={tAi} durationInFrames={tGrow - tAi + overlap}>
        <CinematicShot src="promo/scene6_ai_workflows.png" duration={tGrow - tAi + overlap} zoomIn={false} />
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <h1 style={{ fontFamily: "Inter, sans-serif", fontSize: "170px", color: "#fff", fontWeight: 800, letterSpacing: "-0.04em" }}>AI.</h1>
        </AbsoluteFill>
      </Sequence>

      <Sequence from={tGrow} durationInFrames={tStart - tGrow + overlap}>
        <CinematicShot src="promo/scene2_modern_ui.png" duration={tStart - tGrow + overlap} blur={true} />
        <CinematicText text="Grow your business with WebCreativeClicks" delay={10} />
      </Sequence>

      <Sequence from={tStart} durationInFrames={end - tStart}>
        <CinematicShot src="promo/scene6_ai_workflows.png" duration={end - tStart} blur={true} zoomIn={false} />
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ padding: '30px 60px', backgroundColor: '#ffffff', borderRadius: '100px' }}>
                <h1 style={{ fontFamily: "Inter, sans-serif", fontSize: "70px", color: "#000000", margin: 0, fontWeight: 800, letterSpacing: "-0.02em" }}>Start your project today</h1>
            </div>
        </AbsoluteFill>
      </Sequence>

    </AbsoluteFill>
  );
};
