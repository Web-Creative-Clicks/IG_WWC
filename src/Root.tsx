import "./index.css";
import { Composition } from "remotion";
import { SpeedComparison } from "./SpeedComparison";
import { WebVitals } from "./WebVitals";
import { PromoVideo } from "./PromoVideo";
import { PromoVideoFr } from "./PromoVideoFr";
import { ApplePromo } from "./ApplePromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SpeedComparison"
        component={SpeedComparison}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WebVitals"
        component={WebVitals}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PromoVideo"
        component={PromoVideo}
        durationInFrames={760}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PromoVideoFr"
        component={PromoVideoFr}
        durationInFrames={945}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ApplePromo"
        component={ApplePromo}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
