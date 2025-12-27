# e-Vote Frontend

This repository is a simple React frontend for an e-voting system that talks to a Spring Boot microservices architecture via an API Gateway at `http://localhost:8090`.

Quick steps to get started (Windows PowerShell):

1. Ensure Node.js is upgraded to a version >= 22.12.0 (Vite requires Node >= 20.19+ or 22.12+; this project expects >=22.12).

Option A — using nvm-windows (recommended):
- Download and install from: https://github.com/coreybutler/nvm-windows/releases
- Open a new PowerShell and run:

```powershell
nvm install 22.18.1
nvm use 22.18.1
node -v
```

Option B — install Node via MSI from https://nodejs.org/en/download/ and choose a version >=22.12.

2. From project root, clean and reinstall dependencies:

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
```

3. Start the dev server on port 3000:

```powershell
npm run dev -- --port 3000
```

Troubleshooting:
- If you still see native binding errors related to `rolldown` or similar, ensure `node` was upgraded and `npm install` ran successfully after removing `node_modules` and `package-lock.json`.
- This project uses the official `vite` package in `devDependencies`.

CORS reminder:
- Make sure the backend Gateway/microservices enable CORS for `http://localhost:3000` so the browser can call `http://localhost:8090`.

Files of interest:
- `src/api.js` — Axios helpers to call the Gateway endpoints
- `src/components` — `VoterRegister.js`, `VoteBooth.js`, `Results.js`
- `src/App.js` — Router and navigation

If you want, I can also run an automated edit to pin a different Vite version or change other settings; tell me which option you prefer.
