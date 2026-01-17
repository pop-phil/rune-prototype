# GitHub Pages Deployment Guide

## Option 1: Create a New Repository (Recommended)

This creates a standalone repository just for the rune prototype, making it easy to share.

### Steps:

1. **Create a new GitHub repository:**
   - Go to https://github.com/new
   - Name it something like `rune-prototype` or `autorpg-rune-prototype`
   - Make it **public** (required for free GitHub Pages)
   - Don't initialize with README, .gitignore, or license

2. **Initialize and push the files:**
   ```bash
   cd rune-prototype
   git init
   git add .
   git commit -m "Initial commit: Rune System Prototype"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

3. **Enable GitHub Pages:**
   - Go to your repository on GitHub
   - Click **Settings** → **Pages** (in the left sidebar)
   - Under "Source", select:
     - Branch: **main**
     - Folder: **/ (root)**
   - Click **Save**

4. **Your site will be live at:**
   `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`
   
   (It may take 1-2 minutes to deploy)

## Option 2: Use Existing Repository with `/docs` folder

If you want to keep it in your existing autorpg repository:

1. **Move files to a `docs` folder:**
   ```bash
   cd rune-prototype
   mkdir ../docs
   cp * ../docs/
   cd ../docs
   git add .
   git commit -m "Add rune prototype for GitHub Pages"
   git push
   ```

2. **Enable GitHub Pages:**
   - Go to your autorpg repository on GitHub
   - Settings → Pages
   - Source: **/docs** folder
   - Branch: **main** (or your default branch)

3. **Your site will be at:**
   `https://YOUR_USERNAME.github.io/autorpg/`

## Option 3: Use a Separate Branch

1. **Create a `gh-pages` branch:**
   ```bash
   cd rune-prototype
   git checkout -b gh-pages
   git add .
   git commit -m "Deploy rune prototype to GitHub Pages"
   git push origin gh-pages
   ```

2. **Enable GitHub Pages:**
   - Settings → Pages
   - Source: **gh-pages** branch
   - Folder: **/ (root)**

## Quick Deploy Script

Run this PowerShell script from the `rune-prototype` folder:

```powershell
# Set your GitHub username and repository name
$username = "YOUR_GITHUB_USERNAME"
$repoName = "rune-prototype"

# Initialize git if needed
if (-not (Test-Path .git)) {
    git init
    git add .
    git commit -m "Initial commit: Rune System Prototype"
    git branch -M main
    git remote add origin "https://github.com/$username/$repoName.git"
    git push -u origin main
} else {
    git add .
    git commit -m "Update rune prototype"
    git push
}

Write-Host "`nNext steps:"
Write-Host "1. Go to https://github.com/$username/$repoName/settings/pages"
Write-Host "2. Select 'main' branch and '/' folder"
Write-Host "3. Your site will be at: https://$username.github.io/$repoName/"
```

## Troubleshooting

- **404 Error**: Wait 1-2 minutes after enabling Pages, or check that your files are in the correct folder
- **Files not loading**: Make sure all file paths are relative (they are!)
- **Updates not showing**: Clear browser cache or wait a few minutes for GitHub to rebuild

## Custom Domain (Optional)

If you have a custom domain:
1. Add a `CNAME` file in your repository root with your domain name
2. Configure DNS records as GitHub instructs
