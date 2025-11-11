# WhatsApp Bot Restart Script
# Run this to quickly restart the bot

Write-Host "🔄 Restarting WhatsApp Bot..." -ForegroundColor Cyan

# Stop any running bot process
Write-Host "`n1️⃣ Stopping old bot process..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.Path -like "*whatsapp-bot*"
} | Stop-Process -Force
Start-Sleep -Seconds 2

# Clear old session
Write-Host "2️⃣ Clearing old session..." -ForegroundColor Yellow
$tokensPath = "D:\comp\instagram-sum\reel2notes\whatsapp-bot\tokens"
if (Test-Path $tokensPath) {
    Remove-Item -Recurse -Force $tokensPath
    Write-Host "   ✅ Old session cleared" -ForegroundColor Green
}
else {
    Write-Host "   ℹ️  No old session found" -ForegroundColor Gray
}

# Navigate to bot directory
Set-Location "D:\comp\instagram-sum\reel2notes\whatsapp-bot"

Write-Host "`n3️⃣ Starting bot..." -ForegroundColor Yellow
Write-Host "   📱 Chrome will open - scan QR code with WhatsApp" -ForegroundColor Cyan
Write-Host "   ⏳ Wait for '✅ Bot is ready!'" -ForegroundColor Cyan
Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

# Start bot
npm start
