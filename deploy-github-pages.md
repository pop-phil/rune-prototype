# Deploying to GitHub Pages

## Quick Setup:

1. **Create a new GitHub repository** (or use existing)
   - Name it something like `rune-prototype` or `autorpg-rune-prototype`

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
   - Click **Settings** → **Pages**
   - Under "Source", select **main** branch
   - Select folder: **/ (root)** or **/rune-prototype** (depending on where files are)
   - Click **Save**

4. **Your site will be live at:**
   `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`

## Alternative: Deploy from `/docs` folder

If you want to keep the prototype in a subfolder but deploy from root:

1. Move all files to a `docs` folder in your repo root
2. In GitHub Pages settings, select `/docs` as the source folder
