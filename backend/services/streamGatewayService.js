const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const streamConfig = require('../config/streamConfig');
const cameraRepo = require('../repositories/cameraRepository');

/** @type {Map<string, object>} */
const sessions = new Map();

function ensureRootDir() {
  fs.mkdirSync(streamConfig.hlsRoot, { recursive: true });
}

function getStreamDir(cameraId) {
  return path.join(streamConfig.hlsRoot, cameraId);
}

function sanitizeCameraId(cameraId) {
  return String(cameraId).replace(/[^a-zA-Z0-9_-]/g, '');
}

function mapProcessState(session) {
  if (!session) return 'offline';
  if (session.state === 'starting') return 'connecting';
  if (session.state === 'reconnecting') return 'reconnecting';
  if (session.state === 'failed') return 'failed';
  if (session.state === 'stopped') return 'offline';
  if (session.process && !session.process.killed && session.manifestReady) return 'live';
  if (session.process && !session.process.killed) return 'buffering';
  return session.state || 'offline';
}

function buildSource(rtspUrl) {
  if (rtspUrl && !streamConfig.useTestsrc) {
    return { type: 'rtsp', url: rtspUrl };
  }
  if (rtspUrl) {
    return { type: 'rtsp', url: rtspUrl };
  }
  if (streamConfig.useTestsrc) {
    return { type: 'testsrc' };
  }
  return null;
}

function buildFfmpegArgs(source, outDir) {
  const segmentPattern = path.join(outDir, 'seg_%03d.ts');
  const playlist = path.join(outDir, 'index.m3u8');
  const inputArgs =
    source.type === 'testsrc'
      ? ['-f', 'lavfi', '-i', 'testsrc=size=1280x720:rate=15']
      : ['-rtsp_transport', 'tcp', '-stimeout', '5000000', '-i', source.url];

  return [
    '-hide_banner',
    '-loglevel',
    'error',
    ...inputArgs,
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'ultrafast',
    '-tune',
    'zerolatency',
    '-g',
    '30',
    '-sc_threshold',
    '0',
    '-f',
    'hls',
    '-hls_time',
    String(streamConfig.hlsSegmentSeconds),
    '-hls_list_size',
    String(streamConfig.hlsListSize),
    '-hls_flags',
    'delete_segments+append_list+omit_endlist',
    '-hls_segment_filename',
    segmentPattern,
    playlist,
  ];
}

function waitForManifest(manifestPath, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (fs.existsSync(manifestPath)) {
        resolve(true);
        return;
      }
      if (Date.now() - started > timeoutMs) {
        reject(new Error('HLS manifest not ready'));
        return;
      }
      setTimeout(tick, 250);
    };
    tick();
  });
}

function killSessionProcess(session) {
  if (session?.process && !session.process.killed) {
    session.process.kill('SIGTERM');
  }
}

async function resolveCameraSource(cameraId, user) {
  const scope = cameraRepo.resolveCameraScope(user, {});
  const row = await cameraRepo.findById(cameraId, scope);
  if (row?.rtspUrl) {
    return { rtspUrl: row.rtspUrl, cameraName: row.name, location: row.location || '' };
  }
  if (streamConfig.useTestsrc || streamConfig.demoMode) {
    return { rtspUrl: null, cameraName: row?.name || cameraId, location: row?.location || '' };
  }
  const err = new Error('Camera RTSP URL not configured');
  err.statusCode = 400;
  err.code = 'RTSP_MISSING';
  throw err;
}

async function startStream(cameraId, user, { forceRestart = false } = {}) {
  const safeId = sanitizeCameraId(cameraId);
  if (!safeId) {
    const err = new Error('Invalid camera id');
    err.statusCode = 400;
    err.code = 'INVALID_CAMERA_ID';
    throw err;
  }

  ensureRootDir();

  const existing = sessions.get(safeId);
  if (existing && !forceRestart && mapProcessState(existing) === 'live') {
    return getStreamStatus(safeId);
  }

  if (existing) {
    killSessionProcess(existing);
    sessions.delete(safeId);
  }

  const camera = await resolveCameraSource(safeId, user);
  const source = buildSource(camera.rtspUrl);
  if (!source) {
    const err = new Error('No stream source available');
    err.statusCode = 400;
    err.code = 'STREAM_SOURCE_MISSING';
    throw err;
  }

  const outDir = getStreamDir(safeId);
  fs.mkdirSync(outDir, { recursive: true });

  const manifestPath = path.join(outDir, 'index.m3u8');
  try {
    for (const file of fs.readdirSync(outDir)) {
      fs.unlinkSync(path.join(outDir, file));
    }
  } catch {
    // ignore cleanup errors
  }

  const ffmpegPath = streamConfig.ffmpegPath;
  const args = buildFfmpegArgs(source, outDir);
  const proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'ignore', 'pipe'] });

  const session = {
    cameraId: safeId,
    cameraName: camera.cameraName,
    location: camera.location,
    sourceType: source.type,
    rtspUrl: camera.rtspUrl,
    process: proc,
    state: 'starting',
    manifestReady: false,
    reconnectCount: 0,
    startedAt: new Date().toISOString(),
    lastError: null,
    hlsUrl: `/streams/${safeId}/index.m3u8`,
  };

  sessions.set(safeId, session);

  proc.on('error', (spawnErr) => {
    session.process = null;
    session.state = 'failed';
    session.lastError = spawnErr.code === 'ENOENT'
      ? `FFmpeg not found (${ffmpegPath}). Install FFmpeg or set FFMPEG_PATH.`
      : spawnErr.message;
  });

  proc.stderr.on('data', (chunk) => {
    session.lastError = chunk.toString().trim().slice(-500);
  });

  proc.on('exit', (code) => {
    session.process = null;
    if (session.state === 'stopped') return;

    if (session.reconnectCount < streamConfig.maxReconnectAttempts) {
      session.state = 'reconnecting';
      session.reconnectCount += 1;
      session.manifestReady = false;
      setTimeout(() => {
        startStream(safeId, user, { forceRestart: true }).catch(() => {
          session.state = 'failed';
        });
      }, streamConfig.reconnectDelayMs);
    } else {
      session.state = 'failed';
    }

    if (code && code !== 0 && session.state !== 'reconnecting') {
      session.lastError = session.lastError || `ffmpeg exited with code ${code}`;
    }
  });

  try {
    await waitForManifest(manifestPath);
    session.manifestReady = true;
    session.state = 'live';
  } catch (err) {
    if (session.state === 'failed') {
      throw Object.assign(new Error(session.lastError || 'Stream start failed'), {
        statusCode: 503,
        code: 'STREAM_GATEWAY_UNAVAILABLE',
      });
    }
    session.state = 'buffering';
    session.lastError = err.message;
  }

  return getStreamStatus(safeId);
}

async function stopStream(cameraId) {
  const safeId = sanitizeCameraId(cameraId);
  const session = sessions.get(safeId);
  if (!session) {
    return { camera_id: safeId, stopped: true, state: 'offline' };
  }
  session.state = 'stopped';
  killSessionProcess(session);
  sessions.delete(safeId);
  return { camera_id: safeId, stopped: true, state: 'offline' };
}

async function restartStream(cameraId, user) {
  await stopStream(cameraId);
  return startStream(cameraId, user, { forceRestart: true });
}

function getStreamStatus(cameraId) {
  const safeId = sanitizeCameraId(cameraId);
  const session = sessions.get(safeId);
  const state = mapProcessState(session);

  return {
    camera_id: safeId,
    state,
    hls_url: session?.hlsUrl || `/streams/${safeId}/index.m3u8`,
    hls_ready: !!session?.manifestReady,
    source_type: session?.sourceType || null,
    reconnect_count: session?.reconnectCount || 0,
    started_at: session?.startedAt || null,
    last_error: session?.lastError || null,
    camera_name: session?.cameraName || null,
    location: session?.location || null,
  };
}

async function getPlayback(cameraId, user) {
  let status = getStreamStatus(cameraId);
  if (!['live', 'buffering', 'connecting', 'reconnecting'].includes(status.state)) {
    try {
      status = await startStream(cameraId, user);
    } catch (err) {
      status = getStreamStatus(cameraId);
      return {
        camera_id: status.camera_id,
        state: status.state || 'failed',
        hls_url: status.hls_url,
        hls_ready: false,
        reconnect_count: status.reconnect_count,
        playback: {
          url: status.hls_url,
          message: err.message || status.last_error || 'Stream unavailable',
        },
      };
    }
  }

  return {
    camera_id: status.camera_id,
    state: status.state,
    hls_url: status.hls_url,
    hls_ready: status.hls_ready,
    reconnect_count: status.reconnect_count,
    playback: {
      url: status.hls_url,
      message: status.state === 'live' ? 'Stream ready' : 'Starting stream…',
    },
  };
}

function listStreams() {
  return [...sessions.values()].map((session) => getStreamStatus(session.cameraId));
}

function getHlsFilePath(cameraId, filename) {
  const safeId = sanitizeCameraId(cameraId);
  const safeName = path.basename(filename);
  if (!safeName || safeName.includes('..')) return null;
  const fullPath = path.join(getStreamDir(safeId), safeName);
  if (!fullPath.startsWith(getStreamDir(safeId))) return null;
  return fullPath;
}

function shutdownAll() {
  for (const session of sessions.values()) {
    session.state = 'stopped';
    killSessionProcess(session);
  }
  sessions.clear();
}

module.exports = {
  startStream,
  stopStream,
  restartStream,
  getStreamStatus,
  getPlayback,
  listStreams,
  getHlsFilePath,
  shutdownAll,
};
