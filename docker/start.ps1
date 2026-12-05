# RAGFlow 一键启动脚本
# 用法：powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1

$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot

$webDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'web'
$frontendPort = 9222
$frontendOrigin = "http://127.0.0.1:$frontendPort"
$frontendLoginUrl = "$frontendOrigin/login"
$frontendLogDir = Join-Path $webDir 'node_modules\.cache\ragflow-dev'

$dockerBin = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
if (Test-Path $dockerBin) { $env:PATH = "$dockerBin;$env:PATH" }

function Test-DockerEngine {
    docker info --format '{{.ServerVersion}}' 2>$null | Out-Null
    return $LASTEXITCODE -eq 0
}

function Test-RagflowFrontend {
    try {
        $page = Invoke-WebRequest -Uri $frontendLoginUrl -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        return $page.StatusCode -eq 200 -and
            $page.Content.Contains('/@vite/client') -and
            $page.Content.Contains('<title>RAGFlow</title>')
    } catch {
        return $false
    }
}

function Test-RagflowFrontendApi {
    try {
        $health = Invoke-RestMethod -Uri "$frontendOrigin/api/v1/system/healthz" -TimeoutSec 3 -ErrorAction Stop
        return $health.status -eq 'ok'
    } catch {
        return $false
    }
}

function Start-RagflowFrontend {
    $node = Get-Command node.exe -ErrorAction Stop
    $viteEntry = 'node_modules/vite/bin/vite.js'

    if (-not (Test-Path -LiteralPath (Join-Path $webDir $viteEntry))) {
        Write-Host '正在安装前端依赖...' -ForegroundColor Cyan
        Push-Location -LiteralPath $webDir
        try {
            $npm = Get-Command npm.cmd -ErrorAction Stop
            & $npm.Source ci | Out-Host
            if ($LASTEXITCODE -ne 0) {
                throw 'npm ci 失败，请查看上方输出。'
            }
        } finally {
            Pop-Location
        }
    }

    New-Item -ItemType Directory -Path $frontendLogDir -Force -ErrorAction Stop | Out-Null
    $viteArguments = @($viteEntry, '--host', '127.0.0.1', '--port', $frontendPort, '--strictPort')
    return Start-Process -FilePath $node.Source -ArgumentList $viteArguments `
        -WorkingDirectory $webDir -WindowStyle Hidden -PassThru -ErrorAction Stop `
        -RedirectStandardOutput (Join-Path $frontendLogDir 'vite.log') `
        -RedirectStandardError (Join-Path $frontendLogDir 'vite-error.log')
}

if (-not (Test-DockerEngine)) {
    $desktop = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
    if (-not (Test-Path $desktop)) {
        Write-Host "[错误] 未找到 Docker Desktop，请先安装。" -ForegroundColor Red
        exit 1
    }
    Write-Host "Docker 引擎未运行，正在启动 Docker Desktop..." -ForegroundColor Yellow
    Start-Process -FilePath $desktop -WindowStyle Hidden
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

$frontendProcess = $null
$frontendReady = Test-RagflowFrontend
if ($frontendReady) {
    Write-Host "复用已在 $frontendPort 运行的 RAGFlow 前端。" -ForegroundColor Cyan
} else {
    Write-Host "正在启动 RAGFlow 前端（端口 $frontendPort）..." -ForegroundColor Cyan
    try {
        $frontendProcess = Start-RagflowFrontend
    } catch {
        Write-Host "[错误] 前端启动失败。$($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

Write-Host '等待新版界面和 API 就绪...' -ForegroundColor Cyan
$online = $false
for ($i = 1; $i -le 40; $i++) {
    if ($frontendProcess -and $frontendProcess.HasExited) {
        Write-Host "[错误] 前端进程已退出，请查看 $frontendLogDir\vite-error.log。" -ForegroundColor Red
        exit 1
    }
    if (-not $frontendReady) { $frontendReady = Test-RagflowFrontend }
    if ($frontendReady -and (Test-RagflowFrontendApi)) {
        $online = $true
        break
    }
    Start-Sleep -Seconds 3
}

if ($online) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  RAGFlow 启动成功" -ForegroundColor Green
    Write-Host "  新版界面（Windows Terminal 中按住 Ctrl 点击）" -ForegroundColor Green
    if ($env:WT_SESSION) {
        $escape = [char]27
        $link = '{0}]8;;{1}{0}\{1}{0}]8;;{0}\' -f $escape, $frontendLoginUrl
        Write-Host "  $link" -ForegroundColor Cyan
    } else {
        Write-Host "  $frontendLoginUrl" -ForegroundColor Cyan
    }
    Write-Host "  Docker 镜像界面: http://127.0.0.1/" -ForegroundColor Green
    Write-Host "  账号: admin@ragflow.io" -ForegroundColor Green
    Write-Host "  密码: admin" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    if ($frontendReady) {
        Write-Host '[警告] 前端已启动，API 尚未就绪。请执行 docker compose logs ragflow-cpu 查看日志。' -ForegroundColor Yellow
    } else {
        Write-Host "[警告] 前端暂未就绪，请查看 $frontendLogDir\vite.log 和 vite-error.log。" -ForegroundColor Yellow
    }
    exit 1
}
