require('dotenv').config();

const { isRelaxedEdgeNodeValidation, logRelaxedModeOnce } = require('./config/edgeValidationMode');
if (isRelaxedEdgeNodeValidation()) logRelaxedModeOnce();

const express = require('express');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const connectDB = require('./db/connect');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const edgeRoutes = require('./routes/edgeRoutes');
const watchRoutes = require('./routes/watchRoutes');
const cameraRoutes = require('./routes/cameraRoutes');
const pipelineRoutes = require('./routes/pipelineRoutes');
const alertWorkflowRoutes = require('./routes/alertWorkflowRoutes');
const incidentManagementRoutes = require('./routes/incidentManagementRoutes');
const { apiRouter: streamApiRoutes, hlsRouter: streamHlsRoutes } = require('./routes/streamRoutes');
const profileRoutes = require('./routes/profileRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const runtimeRoutes = require('./routes/runtimeRoutes');
const healthRoutes = require('./routes/healthRoutes');
const { error } = require('./utils/apiResponse');

const app = express();

app.set('trust proxy', env.trustProxy);

if (env.trustProxy) {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto']) {
      req.protocol = req.headers['x-forwarded-proto'];
    }
    if (req.headers['x-forwarded-host']) {
      req.headers.host = req.headers['x-forwarded-host'];
    }
    next();
  });
}

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: env.buildCorsOrigins(env.frontendUrl),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

app.get('/api/health', async (req, res) => {
  let dbStatus = 'ok';
  try {
    const prisma = require('./db/prisma');
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'degraded';
  }

  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'garuda-edge-api',
      database: dbStatus,
    },
    error: null,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/edge', edgeRoutes);
app.use('/api/watch', watchRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/pipeline', pipelineRoutes);
app.use('/api/alerts', alertWorkflowRoutes);
app.use('/api/incidents', incidentManagementRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/v1/runtime', runtimeRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/streams', streamApiRoutes);
app.use('/streams', streamHlsRoutes);

app.use((req, res) => error(res, 'Route not found', 404, 'NOT_FOUND'));

app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  return error(
    res,
    err.message || 'Internal Server Error',
    err.statusCode || 500,
    err.code || 'INTERNAL_ERROR',
    err.details || null
  );
});

async function startServer() {
  await connectDB();

  if (process.env.AUTH_AUTO_SEED === 'true' && process.env.MOCK_AUTH === 'false') {
    const { ensureAuthUsersSeeded } = require('./seeders/seedAuthUsers');
    try {
      const result = await ensureAuthUsersSeeded();
      if (result.created.length) {
        console.log(`🔐 Auth auto-seed: created ${result.created.join(', ')}`);
      }
    } catch (err) {
      console.warn('[AuthAutoSeed]', err.message);
    }
  }

  const httpServer = http.createServer(app);

  httpServer.listen(env.port, env.edgeHost, () => {
    console.log(`✅ GARUDA EDGE API running on http://${env.edgeHost === '0.0.0.0' ? 'localhost' : env.edgeHost}:${env.port}`);
    console.log(`🔐 Auth mode: ${process.env.MOCK_AUTH !== 'false' ? 'database + dev mock fallback' : 'database'}`);
    console.log(`🗄️  Database: PostgreSQL (Prisma / Supabase — feature_logs, alert_media)`);
  });

  process.on('SIGINT', async () => {
    console.log('\nShutting down GARUDA EDGE API...');
    try {
      const streamGateway = require('./services/streamGatewayService');
      streamGateway.shutdownAll();
    } catch {
      // ignore
    }
    const { disconnectDB } = require('./db/connect');
    await disconnectDB();
    process.exit(0);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
