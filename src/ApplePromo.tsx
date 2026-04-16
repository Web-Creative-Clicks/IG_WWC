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

// ─── Design Tokens ───────────────────────────────────────────────────────────
const BRAND_RED = "#BA0000";
const WHITE = "#FFFFFF";
const BLACK = "#000000";
const DARK_BG = "#0a0a0a";

// ─── Font Style ──────────────────────────────────────────────────────────────
// Inter for headlines, "JetBrains Mono" (Nerd Font compatible) for code-style accents
const INTER: React.CSSProperties = {
  fontFamily: "'Inter', 'SF Pro Display', sans-serif",
};
const MONO: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────


const useSlideUp = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 80 } });
  return interpolate(progress, [0, 1], [60, 0]);
};

const useScale = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 22, stiffness: 70 } });
};

// ─── Pill Badge ──────────────────────────────────────────────────────────────
const Pill: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        opacity,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 28px",
        borderRadius: 100,
        backgroundColor: BRAND_RED,
        color: WHITE,
        ...MONO,
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: "0.04em",
        textTransform: "lowercase",
      }}
    >
      <span style={{ opacity: 0.7 }}>//</span> {text}
    </div>
  );
};

// ─── Headline ────────────────────────────────────────────────────────────────
const Headline: React.FC<{
  text: string;
  size?: number;
  color?: string;
  delay?: number;
  weight?: number;
}> = ({ text, size = 120, color = WHITE, delay = 0, weight = 700 }) => {
  const translateY = useSlideUp(delay);
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ overflow: "hidden" }}>
      <h1
        style={{
          ...INTER,
          fontSize: size,
          color,
          margin: 0,
          fontWeight: weight,
          letterSpacing: "-0.04em",
          lineHeight: 1.05,
          transform: `translateY(${translateY}px)`,
          opacity,
        }}
      >
        {text}
      </h1>
    </div>
  );
};

// ─── Sub text ────────────────────────────────────────────────────────────────
const Sub: React.FC<{ text: string; delay?: number; size?: number }> = ({
  text,
  delay = 0,
  size = 36,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const translateY = useSlideUp(delay + 4);

  return (
    <div style={{ overflow: "hidden" }}>
      <p
        style={{
          ...INTER,
          fontSize: size,
          color: "rgba(255,255,255,0.62)",
          margin: 0,
          fontWeight: 400,
          letterSpacing: "-0.01em",
          lineHeight: 1.4,
          transform: `translateY(${translateY}px)`,
          opacity,
        }}
      >
        {text}
      </p>
    </div>
  );
};

// ─── Divider Line ─────────────────────────────────────────────────────────────
const Line: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const width = interpolate(frame - delay, [0, 25], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        height: 2,
        width: `${width}%`,
        backgroundColor: BRAND_RED,
        borderRadius: 2,
        marginBottom: 40,
      }}
    />
  );
};

// ─── Scene Bg ────────────────────────────────────────────────────────────────
const SceneBg: React.FC<{ color?: string; duration: number }> = ({
  color = DARK_BG,
  duration,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6, duration - 8, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: color, opacity }} />
  );
};

// ─── Service Icon Block ───────────────────────────────────────────────────────
const ServiceCard: React.FC<{
  icon: string;
  label: string;
  delay?: number;
}> = ({ icon, label, delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const scale = useScale(delay);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        width: 220,
      }}
    >
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: 28,
          backgroundColor: "rgba(186,0,0,0.12)",
          border: "1.5px solid rgba(186,0,0,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 46,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          ...INTER,
          fontSize: 24,
          color: "rgba(255,255,255,0.8)",
          fontWeight: 500,
          letterSpacing: "-0.01em",
          textAlign: "center",
        }}
      >
        {label}
      </span>
    </div>
  );
};

// ─── Whoosh SFX Component (uses its own Sequence-relative frame) ─────────────
const WhooshSfx: React.FC = () => {
  const frame = useCurrentFrame();
  const vol = interpolate(frame, [0, 5, 22, 30], [0, 0.55, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <Audio src={staticFile("promo/whoosh.mp3")} volume={vol} />;
};

// 20 seconds × 30fps = 600 frames
// Scene Plan:
//   0–90    Scene 1: Opener — logo + tagline fade in (dark bg)
//   90–210  Scene 2: Headline "Concepts. Design. Develop." + red line
//   210–350 Scene 3: Services grid — 4 service cards pop in
//   350–460 Scene 4: "10+ Years" social proof  
//   460–580 Scene 5: CTA — "Start Today" on white bg
//   580–600 Scene 6: Logo sign-off

export const ApplePromo: React.FC = () => {
  // Scene transition frames
  const TRANSITIONS = [95, 210, 350, 460, 580];

  return (
    <AbsoluteFill style={{ backgroundColor: BLACK, fontFamily: "Inter, sans-serif" }}>

      {/* ── BACKGROUND MUSIC (Pixabay CC0: Tech Corporate by PaulYudin) ── */}
      <Audio
        src={staticFile("promo/apple-promo-music.mp3")}
        volume={0.55}
        startFrom={0}
      />

      {/* ── WHOOSH SFX at each scene transition ── */}
      {TRANSITIONS.map((at, i) => (
        <Sequence key={i} from={at} durationInFrames={30}>
          <WhooshSfx />
        </Sequence>
      ))}

      {/* ── SCENE 1: OPENER ── */}
      <Sequence from={0} durationInFrames={100}>
        <SceneBg color={DARK_BG} duration={100} />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 32,
          }}
        >
          {/* Logo */}
          <LogoMark delay={8} />

          {/* Tagline */}
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Sub text="We Create User-friendly Mobile Applications" delay={20} size={32} />
            <Sub text="and Web Experiences" delay={28} size={32} />
          </div>

          {/* URL pill */}
          <div style={{ marginTop: 20 }}>
            <Pill text="webcreativeclicks.com" delay={40} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── SCENE 2: CONCEPTS. DESIGN. DEVELOP. ── */}
      <Sequence from={95} durationInFrames={120}>
        <SceneBg color={DARK_BG} duration={120} />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 0,
            padding: "0 120px",
          }}
        >
          <Line delay={5} />
          <Headline text="Concepts." delay={0} size={130} color={WHITE} />
          <Headline text="Design." delay={10} size={130} color={WHITE} />
          <Headline text="Develop." delay={20} size={130} color={BRAND_RED} />
          <div style={{ marginTop: 40 }}>
            <Sub
              text="From idea to a live, high-performing digital product."
              delay={35}
              size={34}
            />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── SCENE 3: SERVICES ── */}
      <Sequence from={210} durationInFrames={145}>
        <SceneBg color={DARK_BG} duration={145} />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 60,
          }}
        >
          {/* Title */}
          <div style={{ textAlign: "center" }}>
            <Headline text="Everything you need." size={90} delay={0} />
            <Sub text="One agency. All platforms." delay={12} size={36} />
          </div>

          {/* Cards row */}
          <div style={{ display: "flex", gap: 60 }}>
            <ServiceCard icon="🌐" label="Web Design" delay={18} />
            <ServiceCard icon="📱" label="Mobile Apps" delay={28} />
            <ServiceCard icon="🔍" label="SEO" delay={38} />
            <ServiceCard icon="🤖" label="AI & Automation" delay={48} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── SCENE 4: 10+ YEARS PROOF ── */}
      <Sequence from={350} durationInFrames={115}>
        <SceneBg color={DARK_BG} duration={115} />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <NumberCounter target={10} unit="+" delay={0} />
          <Headline text="Years of Experience." size={100} delay={12} weight={600} />
          <div style={{ marginTop: 12 }}>
            <Sub
              text="Trusted by clients across Morocco and beyond."
              delay={22}
              size={36}
            />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── SCENE 5: CTA ── */}
      <Sequence from={460} durationInFrames={125}>
        <SceneBg color={WHITE} duration={125} />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <Headline text="Ready to grow online?" size={118} delay={0} color={BLACK} />
          <Sub
            text="Premium web & mobile agency — ships fast, delivers results."
            delay={15}
            size={36}
          />
          <CtaButton delay={28} />
        </AbsoluteFill>
      </Sequence>

      {/* ── SCENE 6: SIGN-OFF ── */}
      <Sequence from={580} durationInFrames={20}>
        <SceneBg color={DARK_BG} duration={20} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <LogoMark delay={0} />
        </AbsoluteFill>
      </Sequence>

    </AbsoluteFill>
  );
};

// ─── Logo SVG Mark ────────────────────────────────────────────────────────────
const LogoMark: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const scale = useScale(delay);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      {/* Logo image from existing asset */}
      <Img
        src={staticFile("promo/wcc-logo.png")}
        style={{ height: 90, objectFit: "contain" }}
      />
    </div>
  );
};

// ─── Animated Number Counter ──────────────────────────────────────────────────
const NumberCounter: React.FC<{ target: number; unit?: string; delay?: number }> = ({
  target,
  unit = "",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 22, stiffness: 40 } });
  const value = Math.round(interpolate(progress, [0, 1], [0, target]));
  const opacity = interpolate(frame - delay, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ overflow: "hidden", opacity }}>
      <span
        style={{
          ...INTER,
          fontSize: 200,
          fontWeight: 800,
          color: BRAND_RED,
          letterSpacing: "-0.06em",
          lineHeight: 0.9,
        }}
      >
        {value}
        {unit}
      </span>
    </div>
  );
};

// ─── CTA Button ──────────────────────────────────────────────────────────────
const CtaButton: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const scale = useScale(delay);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        display: "flex",
        gap: 24,
        alignItems: "center",
      }}
    >
      <div
        style={{
          padding: "26px 72px",
          borderRadius: 100,
          backgroundColor: BRAND_RED,
          color: WHITE,
          ...INTER,
          fontSize: 34,
          fontWeight: 600,
          letterSpacing: "-0.01em",
        }}
      >
        Start your project →
      </div>
      <div
        style={{
          ...MONO,
          fontSize: 26,
          color: "#444",
          letterSpacing: "0.01em",
        }}
      >
        webcreativeclicks.com
      </div>
    </div>
  );
};
