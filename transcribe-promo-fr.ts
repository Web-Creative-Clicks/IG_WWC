import path from "path";
import {
  downloadWhisperModel,
  transcribe,
  toCaptions,
} from "@remotion/install-whisper-cpp";
import fs from "fs";
import { execSync } from "child_process";
import ffmpegStatic from "ffmpeg-static";

async function run() {
  const to = path.join(process.cwd(), "whisper.cpp");

  console.log("Downloading model...");
  await downloadWhisperModel({
    model: "medium",
    folder: to,
  });

  console.log("Converting audio to 16kHz WAV...");
  const mp3Path = path.join(process.cwd(), "public", "promo", "promo_vo_fr.mp3");
  const wavPath = path.join(process.cwd(), "public", "promo", "promo_vo_fr.wav");
  execSync(`"${ffmpegStatic}" -i "${mp3Path}" -ar 16000 "${wavPath}" -y`);

  console.log("Transcribing audio...");
  const whisperCppOutput = await transcribe({
    model: "medium",
    whisperPath: to,
    whisperCppVersion: "1.5.5",
    inputPath: wavPath,
    tokenLevelTimestamps: true,
    language: "fr", // Set whisper to French
  });

  console.log("Post-processing captions...");
  const { captions } = toCaptions({
    whisperCppOutput,
  });

  const jsonPath = path.join(process.cwd(), "public", "promo", "promo_captions_fr.json");
  fs.writeFileSync(jsonPath, JSON.stringify(captions, null, 2));
  console.log(`Captions written to ${jsonPath}`);
}

run().catch(console.error);
