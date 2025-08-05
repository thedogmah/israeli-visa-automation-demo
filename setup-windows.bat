@echo off
echo 🚀 Israeli Visa Automation Demo Setup for Windows
echo.

echo 📦 Installing dependencies...
npm install

echo 🌐 Installing Playwright browsers...
npx playwright install chromium

echo 📤 Pushing to GitHub...
git remote add origin https://github.com/thedogmah/israeli-visa-automation-demo.git
git branch -M main
git push -u origin main

echo ✅ Setup complete!
echo.
echo 🎯 To run the demo:
echo    node automation-watcher.js
echo.
echo 🌐 Then open: http://localhost:3001
echo.
pause