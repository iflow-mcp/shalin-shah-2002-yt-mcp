# YouTube Learning Path MCP - Claude Desktop Configuration
Write-Host "Setting up Claude Desktop MCP Server..." -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$nodePath = "C:\Program Files\nodejs\node.exe"
if (Test-Path $nodePath) {
    Write-Host "OK - Node.js found" -ForegroundColor Green
} else {
    Write-Host "ERROR - Node.js not found" -ForegroundColor Red
    exit
}

# Check MCP server file
Write-Host "Checking MCP server..." -ForegroundColor Yellow
$mcpPath = "d:\S_Projects\Yt-MCP\index.js"
if (Test-Path $mcpPath) {
    Write-Host "OK - MCP server found" -ForegroundColor Green
} else {
    Write-Host "ERROR - MCP server not found" -ForegroundColor Red
    exit
}

# Create Claude directory
Write-Host "Checking Claude directory..." -ForegroundColor Yellow
$claudeDir = "$env:APPDATA\Claude"
if (!(Test-Path $claudeDir)) {
    New-Item -Path $claudeDir -ItemType Directory -Force | Out-Null
}
Write-Host "OK - Claude directory ready" -ForegroundColor Green

# Write config
Write-Host "Writing configuration..." -ForegroundColor Yellow
$configPath = "$claudeDir\claude_desktop_config.json"

$configContent = @"
{
  "mcpServers": {
    "youtube-learning": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": ["d:\\S_Projects\\Yt-MCP\\index.js"]
    }
  }
}
"@

Set-Content -Path $configPath -Value $configContent -Encoding UTF8
Write-Host "OK - Configuration written" -ForegroundColor Green

Write-Host ""
Write-Host "Configuration file: $configPath" -ForegroundColor Cyan
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Close Claude Desktop completely" -ForegroundColor White
Write-Host "2. Open Task Manager and end any Claude processes" -ForegroundColor White
Write-Host "3. Start Claude Desktop again" -ForegroundColor White
Write-Host "4. Look for MCP tools icon in Claude interface" -ForegroundColor White
Write-Host ""
Write-Host "Done!" -ForegroundColor Green
