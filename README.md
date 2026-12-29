# FrutGo — Fresh Fruits On The Go

A standalone full-stack React + TypeScript + Express web application for FrutGo organic fruit delivery, 200g daily fruit salad subscriptions, and 6km hub express dispatch. Runs locally on Windows, macOS, and Linux with all product imagery, portraits, and state persistence bundled locally—no external cloud project or API keys required.

## Prerequisites
- Node.js 18+ (recommended Node 20 LTS)
- npm 9+

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

   Alternatively, to run the Vite frontend server alone without Express:
   ```bash
   npm run dev:vite
   ```

## Production Build & Launch

```bash
npm run build
NODE_ENV=production npm start
```
On Windows PowerShell:
```powershell
npm run build
$env:NODE_ENV="production"; npm start
```

## Optional Configuration
Copy `.env.example` to `.env` if you want to customize the server port:
```env
PORT=3000
NODE_ENV=development
```
