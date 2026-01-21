# YouTube Learning Path MCP Server - Claude Desktop Setup Script
# This script configures Claude Desktop to use your MCP server

Write-Host "================================" -ForegroundColor Cyan
Write-Host "YouTube Learning Path MCP Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check if Node.js is installed
Write-Host "[1/5] Checking Node.js installation..." -ForegroundColor Yellow
$nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
if ($nodePath) {
    Write-Host "✓ Node.js found at: $nodePath" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found! Please install Node.js first." -ForegroundColor Red
    exit 1
}

# 2. Test MCP server
Write-Host ""
Write-Host "[2/5] Testing MCP server..." -ForegroundColor Yellow
$testProcess = Start-Process -FilePath "node" -ArgumentList "d:\S_Projects\Yt-MCP\index.js" -PassThru -NoNewWindow
Start-Sleep -Seconds 2
if (!$testProcess.HasExited) {
    Write-Host "✓ MCP server starts successfully" -ForegroundColor Green
    Stop-Process -Id $testProcess.Id -Force
} else {
    Write-Host "✗ MCP server failed to start" -ForegroundColor Red
    exit 1
}

# 3. Create Claude config directory
Write-Host ""
Write-Host "[3/5] Checking Claude Desktop directory..." -ForegroundColor Yellow
$claudeDir = "$env:APPDATA\Claude"
if (!(Test-Path $claudeDir)) {
    New-Item -Path $claudeDir -ItemType Directory -Force | Out-Null
    Write-Host "✓ Created Claude directory: $claudeDir" -ForegroundColor Green
} else {
    Write-Host "✓ Claude directory exists: $claudeDir" -ForegroundColor Green
}

# 4. Backup existing config
Write-Host ""
Write-Host "[4/5] Configuring Claude Desktop..." -ForegroundColor Yellow
$configPath = "$claudeDir\claude_desktop_config.json"
if (Test-Path $configPath) {
    $backupPath = "$claudeDir\claude_desktop_config.backup.json"
    Copy-Item $configPath $backupPath -Force
    Write-Host "✓ Backed up existing config to: claude_desktop_config.backup.json" -ForegroundColor Green
}

# 5. Create/Update config
$config = @{
    mcpServers = @{
        "youtube-learning" = @{
            command = "C:\Program Files\nodejs\node.exe"
            args = @("d:\S_Projects\Yt-MCP\index.js")
        }
    }
} | ConvertTo-Json -Depth 10

Set-Content -Path $configPath -Value $config -Encoding UTF8
Write-Host "✓ Updated Claude Desktop config" -ForegroundColor Green

# 6. Show config
Write-Host ""
Write-Host "[5/5] Configuration complete!" -ForegroundColor Yellow
Write-Host ""
Write-Host "Config file location:" -ForegroundColor Cyan
Write-Host $configPath -ForegroundColor White
Write-Host ""
Write-Host "Config content:" -ForegroundColor Cyan
Get-Content $configPath | Write-Host -ForegroundColor White
Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Restart Claude Desktop completely" -ForegroundColor White
Write-Host "2. Look for the MCP icon (plug icon) in Claude" -ForegroundColor White
Write-Host "3. Test by asking: 'What learning paths are available?'" -ForegroundColor White
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Setup Complete!" -ForegroundColor Green
