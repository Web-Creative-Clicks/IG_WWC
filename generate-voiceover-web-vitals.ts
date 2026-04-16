import fs from 'fs';
import path from 'path';

const API_KEY = process.env.ELEVENLABS_API_KEY || 'sk_4d66b357e85816abd51db68f91b9467de832c6ea0a7f5d75'; // fallback if not set

const text = "إيلا ما قدرتش نشد ليك الانتباه ديالك ف هاد 5 ثواني لّولة، غتزيد ف حالك وما غتكمّلش هاد الفيديو. بنادم اليوم ما بقاتش عندو الكانة، كولشي باغي المتعة الفورية. ولهاد السبب، حنا كـ Web Developers خاصنا نكونو موسوسين بـ Page Load Performance. إيلا كان الموقع ديالك ثقيل، غتخسر الفلوس حيت الناس غيهربو. ولكن باش تجيب أداء واعر، القضية معقدة... واش فايت ليك فهمتي شنو هما LCP، FID، و CLS؟ ف هاد الفيديو، غنفهمك شنو هما، والأهم من ذلك، كيفاش تعبرهم وتـ optimiziـهم ف لـ projects ديالك. نبداو بـ Largest Contentful Paint (LCP). ببساطة، هاد المقياس هو الأهم باش تعبر شحال كياخد الموقع باش يبين أكبر عنصر (تصويرة ولا فيديو) ف الشاشة. جوجل كتقول خاص هادشي يطرا ف أقل من 2.5 ثانية. كيفاش تـ optimizih؟ التصاور: خاصك تـ compresserـيهم وتستعمل صيغ بحال WebP. الخطوط (Fonts): استعمل غير القياس لي محتاج. CDN: استعمل منصات بحال Vercel ولا Firebase باش تقرب المعلومات للمستخدم. ندوزو دابا لـ First Input Delay (FID). هادي كتعبر شحال الموقع ديالك خفيف ف التفاعل. يعني ملي كيكليكي لـ user على شي بوطونة، شحال كيخص ديال الوقت باش يجاوبو الموقع؟ خاصها تكون قل من 100ms. الحل هو تنقص من لـ JavaScript الثقيل، وتستعمل تقنيات بحال Web Workers ولا أطر عمل خفيفة بحال Qwik. آخر حاجة هي Cumulative Layout Shift (CLS). هادي كتعبر واش العناصر ف الصفحة كيبقاو ينقزو ملي كيتـ chargوا. أكبر غلط هو تخلي التصاور بلا عبار (Width & Height). ديما حدد القياسات ف لـ code ديالك باش الموقع يبقى ثابت. دابا ندووزو للمعقول! كاين واحد لـ extension جديد ديال Web Vitals ف كروم. كيعطيك كولشي ف لـ console قدام عينيك. وإيلا عندك موقع فيه آلاف الصفحات؟ استعمل Unlighthouse. هاد الأداة كتمسح ليك الموقع كامل ف دقة وحدة وتعطيك تقرير مفصل. جربتها على مواقع كبار والنتائج كانت مبهيرة! لـ Performance هي الساروت ديال الربح ف الويب ديال اليوم. دابا ملي فهمتي كيفاش كيخدمو هاد المقاييس، نوض طبقهم ف لـ projects ديالك. إيلا بغيتي تعلم كتر، دخل لـ fireship.io. شكراً على المشاهدة، ونشوفكم ف الفيديو الجاي!";

async function generate() {
  const voiceId = "PmGnwGtnBs40iau7JfoF";
  console.log(`Using Voice ID: ${voiceId}`);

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

  const outPath = path.join(outDir, 'web_vitals_vo.mp3');
  fs.writeFileSync(outPath, audioBuffer);
  console.log(`Audio written to ${outPath}`);
}

generate().catch(console.error);
