#!/usr/bin/env node
/**
 * Smoke test for GARUDA EDGE camera registry + pipeline BFF APIs.
 * Requires: backend on :5000, valid JWT (edge admin), inference on :8000 for pipeline tests.
 */
require('dotenv').config();
const prisma = require('../db/prisma');

const BASE = process.env.API_TEST_URL || 'http://127.0.0.1:5000/api';

async function login() {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: process.env.TEST_EDGE_ADMIN_USER || 'edgeadmin',
      password: process.env.TEST_EDGE_ADMIN_PASS || 'EdgeAdmin@123',
    }),
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.error?.message || 'Login failed');
  return body.data.access_token;
}

async function api(token, method, path, payload) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function main() {
  console.log('=== Camera Registry API Test ===\n');
  let token;
  try {
    token = await login();
    console.log('1. Login: OK');
  } catch (err) {
    console.error('Login failed:', err.message);
    process.exit(1);
  }

  const list = await api(token, 'GET', '/cameras');
  console.log(`2. GET /cameras: ${list.status} count=${list.body.data?.count ?? '?'}`);

  const status = await api(token, 'GET', '/pipeline/status');
  console.log(`3. GET /pipeline/status: ${status.status} sessions=${status.body.data?.active_sessions ?? '?'}`);

  console.log('\nCamera registry BFF smoke test complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
