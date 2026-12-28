# Deploy TypingGhost to GitHub Pages

1. Create a public repository on GitHub (e.g. `Project-TypingGhost`).
2. Push `c:\projects\typing-ghost` to `main`:
   ```powershell
   git init
   git add -A
   git commit -m "Initial TypingGhost release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/Project-TypingGhost.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Wait ~1 minute for the workflow to finish. Your live URL will be:
   `https://<your-username>.github.io/Project-TypingGhost/`
