# DNS Check Script for bhaktiyogfoundationnepal.org

Write-Host "`n================================================================" -ForegroundColor Cyan
Write-Host "    🔍 Checking DNS Configuration" -ForegroundColor Yellow
Write-Host "================================================================`n" -ForegroundColor Cyan

Write-Host "Checking: bhaktiyogfoundationnepal.org`n" -ForegroundColor White

try {
    Write-Host "🌐 Root domain (@):" -ForegroundColor Yellow
    $result1 = nslookup bhaktiyogfoundationnepal.org 2>&1
    if ($result1 -match "070a7fac.bhaktiyog-foundation.pages.dev" -or $result1 -match "104.21" -or $result1 -match "172.67") {
        Write-Host "   ✅ DNS configured correctly!" -ForegroundColor Green
        Write-Host "   Points to Cloudflare" -ForegroundColor Gray
    } else {
        Write-Host "   ⏳ Still propagating... (wait 2-5 minutes)" -ForegroundColor Yellow
        Write-Host "   Current response:" -ForegroundColor Gray
        Write-Host $result1
    }
} catch {
    Write-Host "   ❌ Not configured yet" -ForegroundColor Red
}

Write-Host ""

try {
    Write-Host "🌐 WWW subdomain:" -ForegroundColor Yellow
    $result2 = nslookup www.bhaktiyogfoundationnepal.org 2>&1
    if ($result2 -match "070a7fac.bhaktiyog-foundation.pages.dev" -or $result2 -match "104.21" -or $result2 -match "172.67") {
        Write-Host "   ✅ DNS configured correctly!" -ForegroundColor Green
        Write-Host "   Points to Cloudflare" -ForegroundColor Gray
    } else {
        Write-Host "   ⏳ Still propagating... (wait 2-5 minutes)" -ForegroundColor Yellow
        Write-Host "   Current response:" -ForegroundColor Gray
        Write-Host $result2
    }
} catch {
    Write-Host "   ❌ Not configured yet" -ForegroundColor Red
}

Write-Host "`n================================================================" -ForegroundColor Cyan
Write-Host "📱 Test URLs:" -ForegroundColor Yellow
Write-Host "   https://bhaktiyogfoundationnepal.org" -ForegroundColor Cyan
Write-Host "   https://www.bhaktiyogfoundationnepal.org" -ForegroundColor Cyan
Write-Host ""
Write-Host "🔄 Run this script again in 2-5 minutes if DNS not ready" -ForegroundColor Gray
Write-Host "================================================================`n" -ForegroundColor Cyan

# Offer to open browser
$open = Read-Host "Open test URLs in browser? (y/n)"
if ($open -eq 'y' -or $open -eq 'Y') {
    Start-Process "https://bhaktiyogfoundationnepal.org"
    Start-Process "https://www.bhaktiyogfoundationnepal.org"
}
