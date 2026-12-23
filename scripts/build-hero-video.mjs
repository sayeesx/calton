import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { chromium } from "@playwright/test";

const FFMPEG = path.join(
  process.env.LOCALAPPDATA || "",
  "ms-playwright",
  "ffmpeg-1013",
  "ffmpeg-win64.exe"
);

const SCENES = [
  { file: "public/images/hero-scenes/01-munnar.jpg", mode: "zoom-in" },
  { file: "public/images/hero-scenes/02-truck.jpg", mode: "pan-right" },
  { file: "public/images/hero-scenes/03-dhl.jpg", mode: "lift-up" },
  { file: "public/images/hero-scenes/04-jk-train.jpg", mode: "pan-left" },
  { file: "public/images/hero-scenes/05-ship.jpg", mode: "zoom-out" },
];

async function encodeVariant({ width, height, fps, crf, bitrate, outPath }) {
  console.log(`Rendering ${path.basename(outPath)} (${width}x${height} @ ${fps}fps, ${bitrate})...`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width, height } });

  const dataUrls = SCENES.map((s) => {
    const buf = fs.readFileSync(path.resolve(process.cwd(), s.file));
    return { mode: s.mode, src: `data:image/jpeg;base64,${buf.toString("base64")}` };
  });

  await page.setContent(`
    <!doctype html>
    <html>
      <body style="margin:0;padding:0;background:#020814;overflow:hidden;">
        <canvas id="c" width="${width}" height="${height}" style="display:block;width:${width}px;height:${height}px;"></canvas>
      </body>
    </html>
  `);

  await page.evaluate(async (scenes) => {
    window.__imgs = await Promise.all(
      scenes.map(
        (s) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve({ img, mode: s.mode });
            img.onerror = reject;
            img.src = s.src;
          })
      )
    );
  }, dataUrls);

  const ff = spawn(
    FFMPEG,
    [
      "-y",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-r",
      String(fps),
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libvpx-vp9",
      "-crf",
      String(crf),
      "-b:v",
      bitrate,
      "-cpu-used",
      "5",
      "-deadline",
      "realtime",
      "-threads",
      "8",
      "-pix_fmt",
      "yuv420p",
      outPath,
    ],
    { stdio: ["pipe", "ignore", "pipe"] }
  );

  let stderrBuf = "";
  let ffClosed = false;
  ff.stderr.on("data", (d) => {
    stderrBuf += d.toString();
  });
  ff.on("close", () => {
    ffClosed = true;
  });

  const sceneSec = 4.0;
  const fadeSec = 0.75;
  const totalSec = SCENES.length * sceneSec; // 20.0s exact
  const totalFrames = Math.round(totalSec * fps);

  for (let frame = 0; frame < totalFrames; frame++) {
    if (ffClosed) {
      throw new Error(`FFmpeg closed unexpectedly:\n${stderrBuf.slice(-800)}`);
    }
    const t = frame / fps;
    const base64Jpg = await page.evaluate(
      ({ t, sceneSec, fadeSec, width, height }) => {
        const canvas = document.getElementById("c");
        const ctx = canvas.getContext("2d");
        const imgs = window.__imgs;
        const count = imgs.length;

        function drawScene(idx, localProgress, alpha) {
          const { img, mode } = imgs[idx % count];
          ctx.save();
          ctx.globalAlpha = alpha;
          const p = Math.max(0, Math.min(1, localProgress));
          let scale = 1.08;
          let tx = 0;
          let ty = 0;

          if (mode === "zoom-in") {
            scale = 1.02 + p * 0.12;
          } else if (mode === "pan-right") {
            scale = 1.12;
            tx = (p - 0.5) * -0.08 * width;
          } else if (mode === "lift-up") {
            scale = 1.04 + p * 0.1;
            ty = (0.5 - p) * 0.06 * height;
          } else if (mode === "pan-left") {
            scale = 1.12;
            tx = (0.5 - p) * -0.08 * width;
          } else {
            scale = 1.14 - p * 0.12;
          }

          const imgRatio = img.width / img.height;
          const canvasRatio = width / height;
          let drawW = width;
          let drawH = height;
          if (imgRatio > canvasRatio) {
            drawW = height * imgRatio;
          } else {
            drawH = width / imgRatio;
          }

          ctx.translate(width / 2 + tx, height / 2 + ty);
          ctx.scale(scale, scale);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }

        ctx.fillStyle = "#020814";
        ctx.fillRect(0, 0, width, height);

        const idx = Math.floor(t / sceneSec) % count;
        const inScene = t - Math.floor(t / sceneSec) * sceneSec;
        const localProgress = inScene / sceneSec;

        drawScene(idx, localProgress, 1);

        if (inScene > sceneSec - fadeSec) {
          const fadeAlpha = (inScene - (sceneSec - fadeSec)) / fadeSec;
          const smoothAlpha = fadeAlpha * fadeAlpha * (3 - 2 * fadeAlpha);
          drawScene((idx + 1) % count, fadeAlpha * (fadeSec / sceneSec), smoothAlpha);
        }

        return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
      },
      { t, sceneSec, fadeSec, width, height }
    );

    const ok = ff.stdin.write(Buffer.from(base64Jpg, "base64"));
    if (!ok && !ffClosed) {
      await new Promise((r) => ff.stdin.once("drain", r));
    }
    if ((frame + 1) % 120 === 0) {
      console.log(`  Encoded ${frame + 1}/${totalFrames} frames`);
    }
  }

  ff.stdin.end();
  await new Promise((resolve, reject) => {
    ff.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited ${code}:\n${stderrBuf.slice(-800)}`));
    });
  });

  await browser.close();
  const stat = fs.statSync(outPath);
  console.log(`  Done: ${path.basename(outPath)} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
}

async function main() {
  fs.mkdirSync(path.resolve(process.cwd(), "public/videos"), { recursive: true });
  await encodeVariant({
    width: 1280,
    height: 720,
    fps: 24,
    crf: 28,
    bitrate: "2000k",
    outPath: path.resolve(process.cwd(), "public/videos/wezten-hero-desktop.webm"),
  });
  await encodeVariant({
    width: 854,
    height: 480,
    fps: 24,
    crf: 32,
    bitrate: "900k",
    outPath: path.resolve(process.cwd(), "public/videos/wezten-hero-mobile.webm"),
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
