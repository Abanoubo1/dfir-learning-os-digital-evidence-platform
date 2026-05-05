# GitHub Upload Guide

This repository is ready to upload as a static website.

## Option 1: GitHub web upload
1. Create a new repository on GitHub, for example: `dfir-engineering-platform`.
2. Upload all files and folders from this project root.
3. Go to Settings > Pages.
4. Under Build and deployment, choose:
   - Source: Deploy from a branch
   - Branch: main
   - Folder: /root
5. Save and wait for GitHub Pages to publish the site.

## Option 2: Git commands
```bash
git init
git add .
git commit -m "Initial DFIR Engineering Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/dfir-engineering-platform.git
git push -u origin main
```

## Hostinger upload
Upload the same files into `public_html`.

## Important
- This is a static frontend project.
- User progress is stored in localStorage.
- No backend or database is required.
- Keep `assets/data` and `assets/js` paths unchanged.
