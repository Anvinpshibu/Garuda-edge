const os = require('os');

function detectLanIp(preferred) {
  if (preferred && preferred !== 'auto' && preferred !== 'localhost') {
    return preferred.replace(/^https?:\/\//, '').split(':')[0];
  }

  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family !== 'IPv4' || iface.internal) continue;
      candidates.push({ name, address: iface.address });
    }
  }

  // Prefer common private ranges
  const score = (ip) => {
    if (ip.startsWith('192.168.')) return 3;
    if (ip.startsWith('10.')) return 2;
    if (ip.startsWith('172.')) return 1;
    return 0;
  };

  candidates.sort((a, b) => score(b.address) - score(a.address));
  return candidates[0]?.address || '127.0.0.1';
}

function buildPublicUrl(config) {
  const explicit = config.EDGE_PUBLIC_URL || config.edgePublicUrl;
  if (explicit && !explicit.includes('localhost') && !explicit.includes('127.0.0.1')) {
    return explicit.replace(/\/$/, '');
  }

  const lanIp = detectLanIp(config.EDGE_LAN_IP || config.edgeLanIp);
  const port = config.EDGE_BACKEND_PORT || config.backendPort || 5001;
  // Public URL base without port — used for LAN access labels
  if (explicit && (explicit.includes('localhost') || explicit.includes('127.0.0.1'))) {
    return `http://${lanIp}`;
  }
  return explicit ? explicit.replace(/\/$/, '') : `http://${lanIp}`;
}

module.exports = { detectLanIp, buildPublicUrl };
