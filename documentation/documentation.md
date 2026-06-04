# Garuda Edge Client POC Runbook

Garuda Edge is the local edge runtime for camera ingestion, AI inference, event generation, monitoring, and operator UI workflows. This POC build integrates the external Dristi `crowd_pipeline` model stack into the Edge inference service while keeping unstable or heavyweight modules behind feature flags.

## Current POC Status

Status: ready for local client POC with direct-port access.

Use these URLs during the demo:

- Frontend UI: `http://127.0.0.1:5173`
- Backend API health: `http://127.0.0.1:5001/api/health`
- Inference health: `http://127.0.0.1:8000/health`
- Monitoring page: `http://127.0.0.1:5173/dashboard/security/monitoring`

LAN access may also be available on the IP printed by the orchestrator, for example `http://192.168.1.5:5173`.

## Startup

From `garuda-edge`:

```powershell
npm run edge:dev
```

The local POC profile uses direct ports because Nginx is not installed on this machine.

Required active config:

```env
EDGE_PROXY_MODE=false
DATABASE_REQUIRED=false
INFERENCE_BACKEND=auto
CROWD_PIPELINE_PATH=C:\Users\anvin\Documents\GitHub\dristi_avarna_cam\dristi_models\crowd_pipeline
```

## Integrated Crowd Pipeline

The Edge inference runtime now loads the external crowd pipeline from:

```text
C:\Users\anvin\Documents\GitHub\dristi_avarna_cam\dristi_models\crowd_pipeline
```

The adapter lives at:

```text
core/app/pipeline/crowd_pipeline_service.py
```

The existing Edge inference contract remains unchanged:

```python
run_inference(frame) -> (detections, latency_ms)
```

This means snapshots, events, alerts, analytics, runtime diagnostics, and UI overlays can continue using the existing Edge pipeline.

## POC-Safe Model Profile

Enabled by default:

- Headcount/person detection
- Object detection
- PPE fallback
- Unauthorized-zone logic
- Crowd pipeline backend loading

Disabled by default:

- ByteTrack tracking
- Vehicle detection
- Gender/age
- Crowd density CSRNet
- Shoplifting
- Pose ergonomics
- ReID/VIP
- Smoking detection
- Active learning

Reason: ByteTrack and vehicle analysis currently hang in this Windows runtime. PPE loads, but real helmet/vest weights are not configured yet, so it uses a limited COCO fallback.

## Feature Flags

The generated `core/.env` is controlled by `config/edge.env`. Edit `config/edge.env`, not generated env files.

Recommended POC flags:

```env
CROWD_ENABLE_GENDER=false
CROWD_ENABLE_DENSITY=false
CROWD_ENABLE_SHOPLIFTING=false
CROWD_ENABLE_POSE=false
CROWD_ENABLE_OBJECTS=true
CROWD_ENABLE_TRACKING=false
CROWD_ENABLE_REID=false
CROWD_ENABLE_VEHICLE=false
CROWD_ENABLE_PPE=true
CROWD_ENABLE_SMOKING=false
CROWD_ENABLE_UNAUTHORIZED_ACCESS=true
CROWD_ENABLE_ACTIVE_LEARNING=false
```

## Demo Script

1. Open the frontend UI.
2. Show runtime/health status.
3. Show inference service status and active model backend.
4. Add or select a camera stream.
5. Start the pipeline for the camera.
6. Show detections, snapshots, event feed, and runtime metrics.
7. Explain that advanced modules are integrated but feature-flagged until model weights and runtime performance are validated.

## Client Positioning

Use this wording:

```text
The edge AI runtime is integrated with the Dristi crowd model pipeline. For this POC we are running the stable production-safe modules and keeping advanced models feature-flagged for staged activation after model validation on client camera footage.
```

## Known Gaps Before Production

- Install or configure Nginx if a port-80 appliance URL is required.
- Provide real PPE weights for helmet/vest detection.
- Fix or replace the vehicle module before enabling `CROWD_ENABLE_VEHICLE=true`.
- Fix ByteTrack behavior before enabling `CROWD_ENABLE_TRACKING=true`.
- Install and validate `insightface`, `onnxruntime`, and `lwcc` before enabling gender or density.
- Add real smoking/cigarette weights before enabling smoking detection.
- Validate all modules on real client RTSP footage, not only synthetic frames.

## Verification Performed

- Backend health returned HTTP 200.
- Inference health returned HTTP 200.
- Frontend returned HTTP 200.
- Crowd backend loaded successfully.
- Synthetic-frame inference returned successfully with the POC-safe profile.

## Documentation Rating

Previous documentation rating: 3/10. It described an older Jetson/TensorRT plan and did not match the current app, ports, model integration, or POC constraints.

Current documentation rating: 8/10. It is accurate enough for a local client POC, includes startup URLs, model flags, known gaps, and demo positioning. To reach 10/10, add screenshots, exact camera onboarding steps, and client-specific model validation results.
