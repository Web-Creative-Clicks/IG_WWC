import fs from 'fs';
import path from 'path';

const API_KEY = process.env.ELEVENLABS_API_KEY || 'sk_4d66b357e85816abd51db68f91b9467de832c6ea0a7f5d75'; // fallback if not set

const text = "Did you know that 53% of Moroccans leave a site if it takes more than 3 seconds to load? If your site is slow, you aren't just losing visitors—you're giving your customers to your competitors on a silver platter. The fix? It's simple: WebP images for lightweight visuals and a CDN like Cloudflare for local speed in Morocco. Don’t let a slow site kill your business. Comment 'SPEED' for a free performance audit.";

// Fetch available voices to ensure we use a valid Voice ID for the given API Key
async function generate() {
  const voicesRes = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": API_KEY }
  });
  if (!voicesRes.ok) {
    console.error("Failed to fetch voices:", await voicesRes.text());
    process.exit(1);
  }
  const voicesData = await voicesRes.json();
  const voiceId = voicesData.voices[0].voice_id;
  console.log(`Using Voice ID: ${voiceId} (${voicesData.voices[0].name})`);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.3,
        },
      }),
    }
  );

  if (!response.ok) {
    console.error("Failed to generate audio:", await response.text());
    process.exit(1);
  }

  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = Buffer.from(arrayBuffer);
  
  const outDir = path.join(process.cwd(), 'public', 'assets');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, 'speed_comparison_vo.mp3');
  fs.writeFileSync(outPath, audioBuffer);
  console.log(`Audio written to ${outPath}`);
}

generate().catch(console.error);
