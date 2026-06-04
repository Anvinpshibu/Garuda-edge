# GARUDA EDGE — Nginx Reverse Proxy (Windows)

Access the platform at **http://192.168.199.3** — no port numbers.

## Architecture

```
Browser → Nginx :80 → /           → Frontend (5173)
                     → /api/*     → Backend  (5000)
                     → /ws/*      → WebSocket (5000)
                     → /streams/* → HLS       (5000)
                     → /inference/* → AI Runtime (8000)
```

## Windows Setup

### 1. Download Nginx

1. Download stable Nginx for Windows: https://nginx.org/en/download.html
2. Extract to e.g. `C:\nginx` or `D:\tools\nginx`
3. Add nginx folder to PATH, **or** set in `config/edge.env`:
   ```
   NGINX_PATH=C:\nginx\nginx.exe
   ```

### 2. Configure LAN IP

Edit `config/edge.env`:

```env
EDGE_PROXY_MODE=true
EDGE_PUBLIC_URL=http://192.168.199.3
EDGE_NGINX_PORT=80
```

Run environment sync:

```bash
npm run edge:env
```

### 3. Start the full platform

**Option A — unified command (recommended):**

```bash
npm run edge:dev
```

Starts backend, inference, frontend, then Nginx.

**Option B — Windows batch:**

```bat
start-garuda-edge.bat
```

Then start Nginx manually (first time):

```bash
npm run edge:nginx:start
```

### 4. Verify

Open: **http://192.168.199.3**

Health check:

```bash
npm run edge:health
```

### 5. Stop

```bash
npm run edge:stop
```

Or:

```bat
stop-garuda-edge.bat
```

## Run Nginx Manually

From repo root:

```bat
nginx -p D:\garuda-edge\nginx -c nginx.conf
```

Stop:

```bat
nginx -p D:\garuda-edge\nginx -c nginx.conf -s stop
```

Reload config:

```bat
nginx -p D:\garuda-edge\nginx -c nginx.conf -s reload
```

## Port 80 on Windows

- Run terminal **as Administrator** if port 80 is blocked
- Or change `EDGE_NGINX_PORT=8080` and update `listen` in `garuda-edge.conf` (not port-free)

## Future HTTPS

1. Place certificates in `nginx/certs/`
2. Uncomment SSL block in `garuda-edge.conf`
3. Set `EDGE_PUBLIC_URL=https://192.168.199.3` or your domain
4. Set `COOKIE_SECURE=true` in `config/edge.env`
5. Cloudflare: terminate SSL at edge, proxy to origin :80

## Logs

- Nginx access: `nginx/logs/access.log`
- Nginx errors: `nginx/logs/error.log`
- Orchestrator: `.edge/logs/`
