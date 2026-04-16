import path from "path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  transcribe,
  toCaptions,
} from "@remotion/install-whisper-cpp";
import fs from "fs";
import { execSync } from "child_process";
import ffmpegStatic from "ffmpeg-static";

async function run() {
  const to = path.join(process.cwd(), "whisper.cpp");

  console.log("Installing Whisper.cpp...");
  await installWhisperCpp({
    to,
    version: "1.5.5",
  });

  console.log("Downloading model...");
  await downloadWhisperModel({
    model: "medium",
    folder: to,
  });

  console.log("Converting audio to 16kHz WAV...");
  const mp3Path = path.join(process.cwd(), "public", "promo", "promo_vo.mp3");
  const wavPath = path.join(process.cwd(), "public", "promo", "promo_vo.wav");
  execSync(`"${ffmpegStatic}" -i "${mp3Path}" -ar 16000 "${wavPath}" -y`);

  console.log("Transcribing audio...");
  const whisperCppOutput = await transcribe({
    model: "medium",
    whisperPath: to,
    whisperCppVersion: "1.5.5",
    inputPath: wavPath,
    tokenLevelTimestamps: true,
  });

  console.log("Post-processing captions...");
  const { captions } = toCaptions({
    whisperCppOutput,
  });

  const jsonPath = path.join(process.cwd(), "public", "promo", "promo_captions.json");
  fs.writeFileSync(jsonPath, JSON.stringify(captions, null, 2));
  console.log(`Captions written to ${jsonPath}`);
}

run().catch(console.error);
