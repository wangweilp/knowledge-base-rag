# RAGFlow 一键启动脚本
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1

$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot

$dockerBin = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
if (Test-Path $dockerBin) { $env:PATH = "$dockerBin;$env:PATH" }

function Test-DockerEngine {
    docker info --format '{{.ServerVersion}}' 2>$null | Out-Null
    return $LASTEXITCODE -eq 0
}

if (-not (Test-DockerEngine)) {
    $desktop = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
    if (-not (Test-Path $desktop)) {
        Write-Host "[错误] 未找到 Docker Desktop，请先安装。" -ForegroundColor Red
        exit 1
    }
    Write-Host "Docker 引擎未运行，正在启动 Docker Desktop..." -ForegroundColor Yellow
    Start-Process $desktop
    $ready = $false
    for ($i = 1; $i -le 60; $i++) {
        Start-Sleep -Seconds 3
        if (Test-DockerEngine) { $ready = $true; break }
        Write-Host "  等待 Docker 引擎启动... ($i/60)" -ForegroundColor DarkGray
    }
    if (-not $ready) {
        Write-Host "[错误] Docker 引擎启动超时，请手动打开 Docker Desktop 后重试。" -ForegroundColor Red
        exit 1
    }
    Write-Host "Docker 引擎已就绪。" -ForegroundColor Green
}

Write-Host "正在启动 RAGFlow 服务..." -ForegroundColor Cyan
docker compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "[错误] docker compose up -d 执行失败，请检查上方输出。" -ForegroundColor Red
    exit 1
}

Write-Host "等待 RAGFlow Web 服务就绪..." -ForegroundColor Cyan
$url = 'http://localhost'
$online = $false
for ($i = 1; $i -le 40; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        if ($resp.StatusCode -eq 200) { $online = $true; break }
    } catch { }
    Start-Sleep -Seconds 3
}

if ($online) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  RAGFlow 启动成功" -ForegroundColor Green
    Write-Host "  登录地址: $url" -ForegroundColor Green
    Write-Host "  账号: admin@ragflow.io" -ForegroundColor Green
    Write-Host "  密码: admin" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "[警告] 容器已启动，但 $url 暂未返回 200。" -ForegroundColor Yellow
    Write-Host "       请稍候手动访问，或执行 docker compose logs ragflow-cpu 查看日志。" -ForegroundColor Yellow
    exit 1
}
