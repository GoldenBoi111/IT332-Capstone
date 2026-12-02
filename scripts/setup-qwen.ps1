param([string]$LitterRepo)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
if (-not $LitterRepo) {
  $candidates = @((Join-Path (Split-Path -Parent $projectRoot) 'Litter-ally'))
  $coordRoot = Join-Path $env:USERPROFILE '.coord/repos'
  if (Test-Path -LiteralPath $coordRoot) {
    $candidates += Get-ChildItem -LiteralPath $coordRoot -Directory | ForEach-Object { Join-Path $_.FullName 'Litter-ally' }
  }
  $LitterRepo = $candidates | Where-Object { Test-Path -LiteralPath (Join-Path $_ 'tts-benchmark/runtime/audio/audiocpp_cli.exe') } | Select-Object -First 1
}
if (-not $LitterRepo) { throw 'Pass -LitterRepo with the path to your Litter-ally checkout.' }
$executable = Join-Path (Resolve-Path -LiteralPath $LitterRepo).Path 'tts-benchmark/runtime/audio/audiocpp_cli.exe'
if (-not (Test-Path -LiteralPath $executable)) { throw 'The Litter-ally audio.cpp runtime is missing.' }
$modelDirectory = Join-Path $projectRoot '.local/qwen'
New-Item -ItemType Directory -Path $modelDirectory -Force | Out-Null
$model = Join-Path $modelDirectory 'qwen3-tts-12hz-1.7b-base-q8_0_v2.gguf'
$expected = '92641a8022d521efd79a5db45e952589b3f2b781680f9abfcf26f075d37b86c6'
if (-not (Test-Path -LiteralPath $model)) {
  Write-Host 'Downloading Qwen Base Q8 (2.7 GB). Reusing the existing audio.cpp CUDA runtime.'
  $url = 'https://huggingface.co/audio-cpp/audio.cpp-gguf/resolve/260c7cdefe0c7508190235869deae079782dd5e4/Qwen3-TTS-12Hz-1.7B-Base-GGUF/qwen3-tts-12hz-1.7b-base-q8_0_v2.gguf?download=true'
  & curl.exe -fL --retry 3 --output "$model.download" $url
  if ($LASTEXITCODE -ne 0) { throw 'Qwen download failed. Run setup again.' }
  if ((Get-FileHash -LiteralPath "$model.download" -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) { throw 'Downloaded model checksum does not match.' }
  Move-Item -LiteralPath "$model.download" -Destination $model
}
if ((Get-FileHash -LiteralPath $model -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) { throw 'Local Qwen model checksum does not match.' }
$envFile = Join-Path $projectRoot '.env.local'
$content = if (Test-Path -LiteralPath $envFile) { [IO.File]::ReadAllText($envFile) } else { '' }
$settings = [ordered]@{ VOICE_DEMO_ENABLED='true'; QWEN_CPP_EXE=$executable.Replace('\','/'); QWEN_BASE_MODEL=$model.Replace('\','/'); QWEN_BACKEND='cuda' }
foreach ($name in $settings.Keys) {
  $line = "$name=$($settings[$name])"
  if ($content -match "(?m)^$name=.*$") { $content = [regex]::Replace($content, "(?m)^$name=.*$", [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $line }) }
  else { $content = $content.TrimEnd() + "`n$line`n" }
}
[IO.File]::WriteAllText($envFile, $content, (New-Object Text.UTF8Encoding($false)))
Write-Host 'Qwen Base is configured. Restart Next.js to use voice generation.'
