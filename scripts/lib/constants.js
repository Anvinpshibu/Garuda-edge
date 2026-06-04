const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

const PATHS = {
  root: ROOT,
  backend: path.join(ROOT, 'backend'),
  frontend: path.join(ROOT, 'user_interface'),
  core: path.join(ROOT, 'core'),
  config: path.join(ROOT, 'config'),
  edgeState: path.join(ROOT, '.edge'),
  logs: path.join(ROOT, '.edge', 'logs'),
  pids: path.join(ROOT, '.edge', 'pids.json'),
};

const DEFAULTS = {
  edgeHost: '0.0.0.0',
  edgePublicUrl: 'http://localhost',
  backendPort: 5001,
  frontendPort: 5173,
  inferencePort: 8000,
  inferenceApiKey: 'garuda_inference_dev_key',
};

const SERVICES = {
  backend: {
    name: 'Backend API',
    color: '\x1b[34m', // blue
    reset: '\x1b[0m',
    healthPath: '/api/health',
    portKey: 'backendPort',
  },
  inference: {
    name: 'AI Inference Runtime',
    color: '\x1b[35m', // magenta
    reset: '\x1b[0m',
    healthPath: '/health',
    portKey: 'inferencePort',
  },
  frontend: {
    name: 'Frontend UI',
    color: '\x1b[32m', // green
    reset: '\x1b[0m',
    healthPath: '/',
    portKey: 'frontendPort',
  },
};

module.exports = { PATHS, DEFAULTS, SERVICES };
