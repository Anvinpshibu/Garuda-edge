# Garuda Edge

Garuda Edge is a local edge AI surveillance runtime with:

- Node/Express backend API and stream gateway
- FastAPI inference runtime
- React/Vite operator UI
- Camera pipeline controls
- Health, runtime, analytics, alerts, and monitoring views
- Integrated Dristi `crowd_pipeline` model adapter

## Quick Start

Install dependencies once:

```powershell
npm install
npm run edge:install
```

Create your local config:

```powershell
Copy-Item config\edge.env.example config\edge.env
```

Start the platform:

```powershell
npm run edge:dev
```

Default direct-port URLs:

- Frontend: `http://127.0.0.1:5173`
- Backend health: `http://127.0.0.1:5001/api/health`
- Inference health: `http://127.0.0.1:8000/health`

## Backend and Frontend Linking

Edit `config/edge.env`; the orchestrator generates:

- `backend/.env`
- `core/.env`
- `user_interface/.env`

The frontend talks to the backend through Vite proxy paths:

- `/api` -> backend API
- `/ws` -> backend WebSocket routes
- `/streams` -> backend stream gateway
- `/inference` -> FastAPI inference service

This means local development works through `http://127.0.0.1:5173` without hardcoding API URLs in React code.

## POC Mode

For local/client POC, use direct ports:

```env
EDGE_PROXY_MODE=false
DATABASE_REQUIRED=false
INFERENCE_BACKEND=auto
```

The POC-safe crowd model profile keeps stable modules enabled and heavyweight modules feature-flagged:

```env
CROWD_ENABLE_OBJECTS=true
CROWD_ENABLE_PPE=true
CROWD_ENABLE_UNAUTHORIZED_ACCESS=true
CROWD_ENABLE_TRACKING=false
CROWD_ENABLE_VEHICLE=false
CROWD_ENABLE_GENDER=false
CROWD_ENABLE_DENSITY=false
CROWD_ENABLE_SHOPLIFTING=false
CROWD_ENABLE_POSE=false
CROWD_ENABLE_REID=false
CROWD_ENABLE_SMOKING=false
```

## Scripts

```powershell
npm run edge:dev
npm run edge:health
npm run edge:logs
npm run edge:stop
npm run edge:validate
```

## Documentation

See `documentation/documentation.md` for the client POC runbook, demo script, model profile, and production gaps.

## Security Notes

Do not commit generated `.env` files, `config/edge.env`, downloaded model weights, runtime streams, or snapshots. Use `config/edge.env.example` as the shareable template.
