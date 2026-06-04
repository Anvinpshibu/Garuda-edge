const { resolveConfig } = require('./loadConfig');
const { logger } = require('./logger');

async function waitForUrl(url, { timeoutMs = 60000, intervalMs = 1000, label = url } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok || res.status < 500) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`Timeout waiting for ${label}`);
}

async function checkServiceHealth(name, url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const ok = res.ok;
    const body = ok ? await res.json().catch(() => ({})) : null;
    return { name, url, ok, status: res.status, body };
  } catch (err) {
    return { name, url, ok: false, error: err.message };
  }
}

async function runHealthChecks(config = resolveConfig()) {
  const entry = config.applianceUrl || config.publicUrl;

  const checks = config.proxyMode
    ? [
        { name: 'Nginx Appliance', url: `${entry}/api/health` },
        { name: 'AI Inference (via proxy)', url: `${entry}/inference/health` },
        { name: 'Frontend (via proxy)', url: `${entry}/` },
      ]
    : [
        { name: 'Backend API', url: `http://127.0.0.1:${config.backendPort}/api/health` },
        { name: 'AI Inference', url: `http://127.0.0.1:${config.inferencePort}/health` },
        { name: 'Frontend UI', url: `http://127.0.0.1:${config.frontendPort}/` },
      ];

  const results = [];
  for (const check of checks) {
    const result = await checkServiceHealth(check.name, check.url);
    results.push(result);
    if (result.ok) logger.success(`✓ ${check.name} — online (${check.url})`);
    else logger.error(`✗ ${check.name} — offline (${result.error || result.status})`);
  }

  const allOk = results.filter((r) => r.name !== 'Frontend (via proxy)' && r.name !== 'Frontend UI').every((r) => r.ok);
  return { results, allOk, entry };
}

module.exports = { waitForUrl, runHealthChecks, checkServiceHealth };
