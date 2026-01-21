# Complete MCP Diagnostic Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MCP Server Diagnostic" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Node.js check
Write-Host "1. Node.js Installation:" -ForegroundColor Yellow
$nodePath = "C:\Program Files\nodejs\node.exe"
if (Test-Path $nodePath) {
    & $nodePath --version
    Write-Host "   Status: OK" -ForegroundColor Green
} else {
    Write-Host "   Status: NOT FOUND" -ForegroundColor Red
}
Write-Host ""

# 2. MCP Server check
Write-Host "2. MCP Server File:" -ForegroundColor Yellow
$mcpPath = "d:\S_Projects\Yt-MCP\index.js"
if (Test-Path $mcpPath) {
    Write-Host "   Path: $mcpPath"
    Write-Host "   Status: OK" -ForegroundColor Green
} else {
    Write-Host "   Status: NOT FOUND" -ForegroundColor Red
}
Write-Host ""

# 3. Config file check
Write-Host "3. Claude Desktop Config:" -ForegroundColor Yellow
$configPath = "$env:APPDATA\Claude\claude_desktop_config.json"
if (Test-Path $configPath) {
    Write-Host "   Path: $configPath"
    Write-Host "   Content:"
    Get-Content $configPath | ForEach-Object { Write-Host "   $_" }
    Write-Host "   Status: OK" -ForegroundColor Green
} else {
    Write-Host "   Status: NOT FOUND" -ForegroundColor Red
}
Write-Host ""

# 4. Test MCP server
Write-Host "4. Testing MCP Server:" -ForegroundColor Yellow
try {
    $testInput = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}'
    $result = $testInput | & $nodePath $mcpPath 2>&1 | Select-Object -Last 1
    if ($result -like '*result*') {
        Write-Host "   Status: WORKING" -ForegroundColor Green
    } else {
        Write-Host "   Status: ERROR" -ForegroundColor Red
        Write-Host "   Output: $result"
    }
} catch {
    Write-Host "   Status: FAILED" -ForegroundColor Red
    Write-Host "   Error: $_"
}
Write-Host ""

# 5. Claude Desktop check
Write-Host "5. Claude Desktop:" -ForegroundColor Yellow
$claudeExe = "$env:LOCALAPPDATA\AnthropicClaude\Claude.exe"
if (Test-Path $claudeExe) {
    Write-Host "   Path: $claudeExe"
    Write-Host "   Status: INSTALLED" -ForegroundColor Green
} else {
    Write-Host "   Status: NOT FOUND" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Close Claude Desktop completely" -ForegroundColor White
Write-Host "2. Kill Claude process in Task Manager" -ForegroundColor White
Write-Host "3. Delete cache: Remove-Item '$env:APPDATA\Claude\Cache' -Recurse -Force" -ForegroundColor White
Write-Host "4. Start Claude Desktop" -ForegroundColor White
Write-Host "5. Look for tools icon (hammer or plug)" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
