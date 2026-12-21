/**
 * 從 public/icons/icon.svg 產生高解析度 Capacitor 行動端圖示／啟動畫面原檔
 * 與 Google Play Console 上架圖形素材（512x512 App Icon、1024x500 置頂圖片）。
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'assets');
const STORE_DIR = path.join(ROOT, 'play-store-assets');

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.mkdirSync(STORE_DIR, { recursive: true });

// 滿版深藍墨底（無圓角，交由 Android Adaptive Icon / iOS 系統裁切）
const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
</svg>`;

// 前景徽章（透明底＋置中縮放至 Android Adaptive Icon 安全區內）
const fgSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="sprintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06b6d4" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="sigmaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#bae6fd" />
    </linearGradient>
  </defs>
  <g transform="translate(154 154) scale(1.4)">
    <circle cx="256" cy="256" r="184" fill="none" stroke="url(#arcGrad)" stroke-width="14" opacity="0.28" />
    <path d="M 102 184 A 170 170 0 0 1 392 146" fill="none" stroke="url(#arcGrad)" stroke-width="14" stroke-linecap="round" />
    <circle cx="256" cy="256" r="142" fill="url(#sprintGrad)" />
    <circle cx="256" cy="256" r="130" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="3" />
    <path d="M 326 174 H 188 L 266 256 L 188 338 H 326" fill="none" stroke="url(#sigmaGrad)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 378 112 L 386 134 L 408 142 L 386 150 L 378 172 L 370 150 L 348 142 L 370 134 Z" fill="#fbbf24" />
  </g>
</svg>`;

// 合成滿版 1024x1024 圖示（供 icon-only 與 Play Store 512x512）
const fullIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#111827" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>
    <linearGradient id="sprintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06b6d4" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="sigmaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#bae6fd" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
  <g transform="translate(82 82) scale(1.68)">
    <circle cx="256" cy="256" r="184" fill="none" stroke="url(#arcGrad)" stroke-width="14" opacity="0.28" />
    <path d="M 102 184 A 170 170 0 0 1 392 146" fill="none" stroke="url(#arcGrad)" stroke-width="14" stroke-linecap="round" />
    <circle cx="256" cy="256" r="142" fill="url(#sprintGrad)" />
    <circle cx="256" cy="256" r="130" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="3" />
    <path d="M 326 174 H 188 L 266 256 L 188 338 H 326" fill="none" stroke="url(#sigmaGrad)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 378 112 L 386 134 L 408 142 L 386 150 L 378 172 L 370 150 L 348 142 L 370 134 Z" fill="#fbbf24" />
  </g>
</svg>`;

// Google Play 商店置頂橫幅圖（1024x500 Feature Graphic）
const featureGraphicSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="fgBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1120" />
      <stop offset="55%" stop-color="#111b33" />
      <stop offset="100%" stop-color="#172554" />
    </linearGradient>
    <linearGradient id="sprintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06b6d4" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="sigmaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#bae6fd" />
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#fgBg)" />
  <circle cx="880" cy="80" r="240" fill="#2563eb" opacity="0.14" />
  <circle cx="170" cy="430" r="190" fill="#06b6d4" opacity="0.12" />

  <!-- 左側品牌徽章 -->
  <g transform="translate(86 84) scale(0.65)">
    <rect width="512" height="512" rx="112" fill="#0d1424" stroke="#1e3a5f" stroke-width="6" />
    <circle cx="256" cy="256" r="184" fill="none" stroke="url(#arcGrad)" stroke-width="14" opacity="0.28" />
    <path d="M 102 184 A 170 170 0 0 1 392 146" fill="none" stroke="url(#arcGrad)" stroke-width="14" stroke-linecap="round" />
    <circle cx="256" cy="256" r="142" fill="url(#sprintGrad)" />
    <circle cx="256" cy="256" r="130" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="3" />
    <path d="M 326 174 H 188 L 266 256 L 188 338 H 326" fill="none" stroke="url(#sigmaGrad)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 378 112 L 386 134 L 408 142 L 386 150 L 378 172 L 370 150 L 348 142 L 370 134 Z" fill="#fbbf24" />
  </g>

  <!-- 右側品牌標語 -->
  <g font-family="Microsoft JhengHei, Noto Sans TC, Segoe UI, sans-serif">
    <rect x="466" y="114" width="256" height="36" rx="18" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.45)" />
    <text x="594" y="138" text-anchor="middle" fill="#7dd3fc" font-size="18" font-weight="700">108 課綱高中數學全 10 冊</text>

    <text x="466" y="220" fill="#ffffff" font-size="64" font-weight="800" letter-spacing="2">數練速練</text>
    <text x="468" y="266" fill="#93c5fd" font-size="28" font-weight="700" letter-spacing="1.5">MathSprint</text>

    <text x="468" y="324" fill="#e2e8f0" font-size="24" font-weight="600">觀念遮罩背誦・閃卡記憶曲線・800 題學測真題</text>
    <text x="468" y="366" fill="#94a3b8" font-size="20">免費無廣告・斷網離線刷題・即時對戰與排行榜</text>
  </g>
</svg>`;

async function main() {
  await sharp(Buffer.from(bgSvg)).resize(1024, 1024).png().toFile(path.join(ASSETS_DIR, 'icon-background.png'));
  await sharp(Buffer.from(fgSvg)).resize(1024, 1024).png().toFile(path.join(ASSETS_DIR, 'icon-foreground.png'));
  await sharp(Buffer.from(fullIconSvg)).resize(1024, 1024).png().toFile(path.join(ASSETS_DIR, 'icon-only.png'));

  // 啟動畫面（2732x2732 深藍底＋居中徽章）
  const splashLogo = await sharp(Buffer.from(fgSvg)).resize(820, 820).png().toBuffer();
  const splashCanvas = await sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: { r: 11, g: 14, b: 20, alpha: 1 }
    }
  })
    .composite([{ input: splashLogo, gravity: 'center' }])
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(ASSETS_DIR, 'splash.png'), splashCanvas);
  fs.writeFileSync(path.join(ASSETS_DIR, 'splash-dark.png'), splashCanvas);

  // Google Play Console 商店圖片素材
  await sharp(Buffer.from(fullIconSvg)).resize(512, 512).png().toFile(path.join(STORE_DIR, 'app-icon-512.png'));
  await sharp(Buffer.from(featureGraphicSvg)).resize(1024, 500).png().toFile(path.join(STORE_DIR, 'feature-graphic-1024x500.png'));

  console.log('Generated Capacitor assets and Play Store graphics successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
