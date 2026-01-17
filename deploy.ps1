# GitHub Pages Deployment Script
# Run this from the rune-prototype folder

param(
    [Parameter(Mandatory=$true)]
    [string]$Username,
    
    [Parameter(Mandatory=$true)]
    [string]$RepoName
)

Write-Host "🚀 Deploying Rune Prototype to GitHub Pages..." -ForegroundColor Cyan
Write-Host ""

# Check if git is initialized
if (-not (Test-Path .git)) {
    Write-Host "📦 Initializing git repository..." -ForegroundColor Yellow
    git init
    git add .
    git commit -m "Initial commit: Rune System Prototype"
    git branch -M main
    
    Write-Host "🔗 Adding remote repository..." -ForegroundColor Yellow
    git remote add origin "https://github.com/$Username/$RepoName.git"
    
    Write-Host "📤 Pushing to GitHub..." -ForegroundColor Yellow
    git push -u origin main
} else {
    Write-Host "📝 Checking for changes..." -ForegroundColor Yellow
    git add .
    $status = git status --porcelain
    if ($status) {
        git commit -m "Update rune prototype"
        git push
        Write-Host "✅ Changes pushed!" -ForegroundColor Green
    } else {
        Write-Host "ℹ️  No changes to commit" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "✨ Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. Go to: https://github.com/$Username/$RepoName/settings/pages" -ForegroundColor White
Write-Host "2. Under 'Source', select:" -ForegroundColor White
Write-Host "   - Branch: main" -ForegroundColor Gray
Write-Host "   - Folder: / (root)" -ForegroundColor Gray
Write-Host "3. Click 'Save'" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Your site will be live at:" -ForegroundColor Cyan
Write-Host "   https://$Username.github.io/$RepoName/" -ForegroundColor Yellow
Write-Host ""
Write-Host "⏱️  It may take 1-2 minutes for the site to be available." -ForegroundColor Gray
