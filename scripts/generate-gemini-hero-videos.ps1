# Wezten Hero Video Pipeline — Native Gemini Omni 1.2 Flash (`gemini-api video`) + FFmpeg CDN Compression
# Usage:
#   1. Install gemini-api CLI (https://aistudio.google.com/docs/cli.md)
#   2. Authenticate: gemini-api configure --api-key "<YOUR_GEMINI_API_KEY>"
#   3. Run: powershell -ExecutionPolicy Bypass -File scripts/generate-gemini-hero-videos.ps1

$ErrorActionPreference = "Stop"
$OutDir = "public\videos\raw"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$Scenes = @(
  @{ Name = "01_munnar"; Prompt = "Hyperrealistic sweeping aerial drone shot of lush terraced spice plantations with cardamom and black pepper vines in misty Munnar, Kerala, India at golden sunrise, drifting fog, ARRI Alexa 65 cinema quality, no text" },
  @{ Name = "02_truck"; Prompt = "Hyperrealistic wide tracking shot of a modern white and cobalt-blue long-haul cargo freight truck cruising along a sweeping misty highway through the Western Ghats mountains of India at dawn, wet road reflections, ARRI Alexa look, no text" },
  @{ Name = "03_dhl"; Prompt = "Hyperrealistic telephoto cinema shot of a yellow-and-red DHL Express wide-body cargo freighter jet rotating and lifting off a glistening international airport runway at dusk blue hour with glowing runway lights, ARRI Alexa look, no text" },
  @{ Name = "04_jk_train"; Prompt = "Hyperrealistic wide cinematic aerial shot of an Indian Railways express train crossing a dramatic high railway arch viaduct over a misty pine valley with snow-dusted Himalayan peaks in Jammu and Kashmir at sunrise, no text" },
  @{ Name = "05_ship"; Prompt = "Hyperrealistic wide aerial shot of a massive international container ship loaded with stacked cobalt-blue containers sailing steadily across deep dark-blue ocean swells leaving crisp white wake trails under twilight clouds, no text" }
)

Write-Host "Submitting 5 parallel Gemini Omni 1.2 Flash video generation jobs..." -ForegroundColor Cyan
$Jobs = @()
foreach ($s in $Scenes) {
  $vidId = gemini-api video $s.Prompt -m gemini-omni-1.2-flash --aspect-ratio 16:9 --resolution 1080p --async
  $Jobs += @{ Name = $s.Name; Id = $vidId.Trim() }
  Write-Host "  Queued $($s.Name): $vidId"
}

foreach ($j in $Jobs) {
  $outPath = Join-Path $OutDir "$($j.Name).mp4"
  Write-Host "Waiting for $($j.Name)..." -ForegroundColor Yellow
  gemini-api video --resume $j.Id --out $outPath
}

Write-Host "All 5 native Gemini MP4 clips saved to $OutDir. Stitching & compressing for CDN..." -ForegroundColor Green
$Ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $Ffmpeg) {
  $Ffmpeg = (Get-ChildItem "$env:LOCALAPPDATA\ms-playwright" -Recurse -Filter "ffmpeg*.exe" | Select-Object -First 1).FullName
}

$Filter = "[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS[v0];" +
          "[1:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS[v1];" +
          "[2:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS[v2];" +
          "[3:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS[v3];" +
          "[4:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS[v4];" +
          "[v0][v1]xfade=transition=fade:duration=0.7:offset=4.3[x01];" +
          "[x01][v2]xfade=transition=fade:duration=0.7:offset=8.6[x02];" +
          "[x02][v3]xfade=transition=fade:duration=0.7:offset=12.9[x03];" +
          "[x03][v4]xfade=transition=fade:duration=0.7:offset=17.2,format=yuv420p[vout]"

& $Ffmpeg -y `
  -i "$OutDir\01_munnar.mp4" -i "$OutDir\02_truck.mp4" -i "$OutDir\03_dhl.mp4" -i "$OutDir\04_jk_train.mp4" -i "$OutDir\05_ship.mp4" `
  -filter_complex $Filter -map "[vout]" -an -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -cpu-used 2 `
  "public\videos\wezten-hero-desktop.webm"

Write-Host "Done! Compressed CDN hero reel written to public\videos\wezten-hero-desktop.webm" -ForegroundColor Green
