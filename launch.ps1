# 2027 跨年烟花夜 · 一键启动器
# 双击「一键启动.bat」即可：自动找 Node、自动挑空闲端口、已启动则直接复用、然后打开浏览器。

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $Root

# 手机端入口（已部署到 GitHub Pages，手机无需电脑开机即可打开）
$PhoneUrl = 'https://kenisqf.github.io/fireworks-2027/'
function Show-PhoneHint {
  Write-Host ""
  Write-Host "【手机打开】$PhoneUrl" -ForegroundColor Cyan
  Write-Host "             也可以双击桌面上的「手机扫码打开.png」，用微信或手机相机扫码。" -ForegroundColor Cyan
  Write-Host ""
}

function Find-Node {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $candidates = @(
    "$env:ProgramFiles\nodejs\node.exe",
    "${env:ProgramFiles(x86)}\nodejs\node.exe",
    "$env:LOCALAPPDATA\Programs\nodejs\node.exe",
    "$env:APPDATA\nvm\current\node.exe"
  )
  foreach ($c in $candidates) { if (Test-Path -LiteralPath $c) { return $c } }
  return $null
}

function Test-PortFree([int]$Port) {
  try {
    $l = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
    $l.Start(); $l.Stop(); return $true
  } catch { return $false }
}

function Test-FireworksRunning([int]$Port) {
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 2
    return ($r.StatusCode -eq 200 -and $r.Content -match '跨年烟花夜')
  } catch { return $false }
}

$node = Find-Node
if (-not $node) {
  Write-Host "没有找到 Node.js（运行本页面必须用它起一个本地服务）。" -ForegroundColor Yellow
  Write-Host "正在打开官方下载页，安装 Node.js 18 或更高版本后再双击本文件。" -ForegroundColor Yellow
  Start-Process 'https://nodejs.org/zh-cn/download'
  Read-Host "按回车键关闭"
  exit 1
}

# 1) 已经在跑 → 直接复用，不重复启动
foreach ($p in 8093..8102) {
  if (Test-FireworksRunning $p) {
    Write-Host "检测到跨年烟花服务已在运行，直接打开浏览器：http://127.0.0.1:$p/" -ForegroundColor Green
    Show-PhoneHint
    Start-Process "http://127.0.0.1:$p/"
    exit 0
  }
}

# 2) 挑一个空闲端口
$port = $null
foreach ($p in 8093..8102) { if (Test-PortFree $p) { $port = $p; break } }
if (-not $port) {
  Write-Host "8093-8102 端口都被占用了，请关掉占用这些端口的程序后重试。" -ForegroundColor Red
  Read-Host "按回车键关闭"
  exit 1
}

# 3) 启动本地服务（最小化窗口，关闭该窗口即停止服务）
Start-Process -FilePath $node `
  -ArgumentList @("`"$Root\serve.mjs`"", "$port", '--no-open') `
  -WorkingDirectory $Root -WindowStyle Minimized

# 4) 等服务起来再开浏览器
$url = "http://127.0.0.1:$port/"
$ok = $false
for ($i = 0; $i -lt 60; $i++) {
  if (Test-FireworksRunning $port) { $ok = $true; break }
  Start-Sleep -Milliseconds 250
}
if ($ok) {
  Write-Host "跨年烟花夜已启动：$url" -ForegroundColor Green
  Write-Host "使用期间请保留任务栏里那个最小化的 Node 窗口；用完关掉它即可停止服务。" -ForegroundColor Gray
  Show-PhoneHint
  Start-Process $url
  Start-Sleep -Seconds 2
} else {
  Write-Host "服务启动失败，请检查是否有安全软件拦截了 Node。" -ForegroundColor Red
  Read-Host "按回车键关闭"
  exit 1
}