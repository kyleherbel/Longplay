# Longplay one-time setup (Windows 10/11). The macOS equivalent is ./setup.sh.
# Needs: ffmpeg, Node.js, Python 3.10+ and Git for Windows (for Git Bash), e.g.
#   winget install Gyan.FFmpeg OpenJS.NodeJS Python.Python.3.13 Git.Git
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
# Pick up tools installed since this shell started.
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")

function Say($m) { Write-Host "`n> $m" -ForegroundColor White }
function Need($cmd, $winget) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
    throw "$cmd not found. Install it (winget install $winget), open a new terminal, then re-run .\setup.ps1"
  }
}
Need ffmpeg Gyan.FFmpeg
Need node OpenJS.NodeJS
Need npm OpenJS.NodeJS

Say "Creating Python environment (.venv)"
if (Get-Command py -ErrorAction SilentlyContinue) { $python = "py"; $pyArgs = @("-3") }
elseif (Get-Command python -ErrorAction SilentlyContinue) { $python = "python"; $pyArgs = @() }
else { throw "Python not found. Install it (winget install Python.Python.3.13), then re-run .\setup.ps1" }
if (-not (Test-Path .venv\Scripts\python.exe)) { & $python @pyArgs -m venv .venv; if ($LASTEXITCODE) { throw "venv failed" } }
.\.venv\Scripts\python.exe -m pip install -q --upgrade pip
.\.venv\Scripts\python.exe -m pip install -q -r requirements.txt
if ($LASTEXITCODE) { throw "pip install failed" }
if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
  Say "NVIDIA GPU found: installing CUDA libraries for transcription (~1 GB)"
  .\.venv\Scripts\python.exe -m pip install -q -r requirements-cuda.txt
  if ($LASTEXITCODE) { Write-Warning "CUDA libraries failed to install: transcription will use the CPU" }
}

Say "Installing the Remotion editor"
Push-Location editor
npm ci --no-audit --no-fund
$code = $LASTEXITCODE
Pop-Location
if ($code) { throw "npm ci failed" }

Say "Fetching brand logos (Wikimedia Commons)"
$bash = Join-Path $env:ProgramFiles "Git\bin\bash.exe"
if (Test-Path $bash) { & $bash tools/fetch_logos.sh }
else { Write-Warning "Git Bash not found: skipped logos. Install Git for Windows and run: & '$bash' tools/fetch_logos.sh" }

Say "Checking the whisper backend"
.\.venv\Scripts\python.exe -c "import sys; sys.path.insert(0, 'tools'); import whisper_backend as w; print('  backend:', w.BACKEND); w.BACKEND == 'faster-whisper' and w._fw_model()"

Say "Done. Start with:  .\longplay new my-video C:\path\to\raw-recording.mp4"
