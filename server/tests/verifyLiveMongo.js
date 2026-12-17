/**
 * End-to-end verification script against a live MongoDB instance.
 * Requires server/.env to be configured with a reachable MONGO_URI and JWT_SECRET.
 *
 * Usage: node tests/verifyLiveMongo.js
 */
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const { app } = require('../server');
const User = require('../models/User');
const Application = require('../models/Application');

const run = async () => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error(
      'Missing MONGO_URI or JWT_SECRET in server/.env. Configure server/.env first.'
    );
    process.exit(1);
  }

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const testEmail = `jobtrack_e2e_${Date.now()}@example.com`;
  let createdUserId = null;

  try {
    const req = async (route, opts = {}) => {
      const res = await fetch(`${baseUrl}${route}`, {
        ...opts,
        headers: {
          'Content-Type': 'application/json',
          ...(opts.headers || {}),
        },
      });
      return { status: res.status, data: await res.json() };
    };

    const reg = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Mongo E2E User',
        email: testEmail,
        password: 'password123',
      }),
    });
    assert.equal(reg.status, 201);
    const token = reg.data.token;
    createdUserId = reg.data.user._id;

    const created = await req('/api/applications', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        companyName: 'MongoDB Inc.',
        jobRole: 'Developer Relations Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-15',
        status: 'Interview',
      }),
    });
    assert.equal(created.status, 201);

    const stats = await req('/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(stats.status, 200);
    assert.equal(stats.data.stats.total, 1);
    assert.equal(stats.data.stats.interview, 1);

    console.log('Live MongoDB E2E verification passed!');
  } finally {
    if (createdUserId) {
      await Application.deleteMany({ userId: createdUserId });
      await User.deleteOne({ _id: createdUserId });
    }
    server.close();
    await mongoose.connection.close();
  }
};

run().catch((err) => {
  console.error('Live MongoDB E2E verification failed:', err);
  process.exit(1);
});
