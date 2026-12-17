const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-jobtrack-suite';
process.env.JWT_EXPIRES_IN = '1h';

const { app } = require('../server');
const User = require('../models/User');
const Application = require('../models/Application');
const { errorHandler } = require('../middleware/errorMiddleware');
const {
  validateRegisterInput,
  validateLoginInput,
  validateApplicationInput,
  validateProfileInput,
  isValidObjectId,
  escapeRegex,
} = require('../utils/validators');

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const requestJson = async (baseUrl, path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  return { status: response.status, data };
};

// --- Unit Tests: Validators ---

test('validators: validateRegisterInput rejects invalid inputs and accepts valid data', () => {
  const invalid = validateRegisterInput({
    name: 'A',
    email: 'not-an-email',
    password: '123',
  });
  assert.equal(invalid.length, 3);

  const valid = validateRegisterInput({
    name: 'Alex Rivera',
    email: 'alex@example.com',
    password: 'securePassword123',
  });
  assert.equal(valid.length, 0);
});

test('validators: validateApplicationInput enforces required fields and URL rules', () => {
  const missing = validateApplicationInput({});
  assert.ok(missing.some((e) => e.field === 'companyName'));
  assert.ok(missing.some((e) => e.field === 'jobRole'));
  assert.ok(missing.some((e) => e.field === 'jobType'));
  assert.ok(missing.some((e) => e.field === 'location'));
  assert.ok(missing.some((e) => e.field === 'applicationDate'));

  const badUrl = validateApplicationInput({
    companyName: 'Acme Corp',
    jobRole: 'Backend Intern',
    jobType: 'Internship',
    location: 'Remote',
    applicationDate: '2026-12-01',
    status: 'Applied',
    companyWebsite: 'ftp://invalid.local',
  });
  assert.equal(badUrl.length, 1);
  assert.equal(badUrl[0].field, 'companyWebsite');

  const valid = validateApplicationInput({
    companyName: 'Acme Corp',
    jobRole: 'Backend Intern',
    jobType: 'Internship',
    location: 'Remote',
    applicationDate: '2026-12-01',
    status: 'Interview',
    companyWebsite: 'https://acme.example.com',
  });
  assert.equal(valid.length, 0);
});

test('validators: isValidObjectId and escapeRegex behave safely', () => {
  assert.equal(isValidObjectId('not-an-id'), false);
  assert.equal(isValidObjectId(new mongoose.Types.ObjectId().toString()), true);
  assert.equal(escapeRegex('C++ (Intern)'), 'C\\+\\+ \\(Intern\\)');
  assert.equal(validateLoginInput({ email: '', password: '' }).length, 2);
  assert.equal(validateProfileInput({ name: 'A' }).length, 1);
});

test('models & errorMiddleware: User bcrypt hook, toJSON, Application validation, and Mongoose error mapping', async () => {
  // User pre-save bcrypt hashing & matchPassword
  const user = new User({
    name: 'Model Tester',
    email: 'model@example.com',
    password: 'mySecretPassword',
  });
  await user.validate();
  await new Promise((resolve, reject) => {
    User.schema.s.hooks.execPre('save', user, (err) => (err ? reject(err) : resolve()));
  });
  assert.ok(user.password.startsWith('$2b$'));
  assert.equal(await user.matchPassword('mySecretPassword'), true);
  assert.equal(await user.matchPassword('wrongPassword'), false);
  assert.equal(user.toJSON().password, undefined);

  // Application schema validation (enums & URL)
  const validApp = new Application({
    userId: new mongoose.Types.ObjectId(),
    companyName: 'Linear',
    jobRole: 'Product Engineer',
    jobType: 'Full-time',
    location: 'Remote',
    applicationDate: new Date('2026-12-10'),
    status: 'Shortlisted',
    companyWebsite: 'https://linear.app',
  });
  await validApp.validate();

  const badApp = new Application({
    userId: new mongoose.Types.ObjectId(),
    companyName: 'Linear',
    jobRole: 'Product Engineer',
    jobType: 'Contract',
    location: 'Remote',
    companyWebsite: 'not-a-url',
  });
  await assert.rejects(() => badApp.validate(), (err) => err.name === 'ValidationError');

  // errorHandler maps CastError -> 400 and duplicate key 11000 -> 409
  const mockRes = () => {
    const out = { statusCode: null, body: null };
    return {
      out,
      status(code) {
        out.statusCode = code;
        return this;
      },
      json(payload) {
        out.body = payload;
        return this;
      },
    };
  };

  const castRes = mockRes();
  errorHandler({ name: 'CastError', path: '_id', value: 'bad-id' }, {}, castRes, () => {});
  assert.equal(castRes.out.statusCode, 400);

  const dupRes = mockRes();
  errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, dupRes, () => {});
  assert.equal(dupRes.out.statusCode, 409);
});

// --- HTTP Integration Tests (with in-memory Mongoose model stubs) ---

test('API Integration: full auth, applications CRUD, filtering, ownership, dashboard stats & profile', async (t) => {
  const usersStore = [];
  const appsStore = [];

  const originalUserMethods = {
    findOne: User.findOne,
    create: User.create,
    findById: User.findById,
  };
  const originalAppMethods = {
    create: Application.create,
    find: Application.find,
    findById: Application.findById,
    aggregate: Application.aggregate,
  };

  const makeUserDoc = (doc) => {
    const record = { ...doc };
    return {
      ...record,
      matchPassword: (plain) => bcrypt.compare(plain, record.password),
      save: async function save() {
        const idx = usersStore.findIndex(
          (u) => u._id.toString() === this._id.toString()
        );
        const updated = {
          ...usersStore[idx],
          name: this.name,
          headline: this.headline,
          targetRole: this.targetRole,
          location: this.location,
          bio: this.bio,
          updatedAt: new Date(),
        };
        usersStore[idx] = updated;
        return makeUserDoc(updated);
      },
    };
  };

  const makeAppDoc = (doc) => ({
    ...doc,
    save: async function save() {
      const idx = appsStore.findIndex(
        (a) => a._id.toString() === this._id.toString()
      );
      const updated = {
        ...appsStore[idx],
        companyName: this.companyName,
        jobRole: this.jobRole,
        jobType: this.jobType,
        location: this.location,
        applicationDate: new Date(this.applicationDate),
        status: this.status,
        companyWebsite: this.companyWebsite,
        description: this.description,
        notes: this.notes,
        updatedAt: new Date(),
      };
      appsStore[idx] = updated;
      return updated;
    },
    deleteOne: async function deleteOne() {
      const idx = appsStore.findIndex(
        (a) => a._id.toString() === this._id.toString()
      );
      if (idx !== -1) appsStore.splice(idx, 1);
    },
  });

  User.findOne = ({ email }) => {
    const found = usersStore.find((u) => u.email === email);
    const result = found ? makeUserDoc(found) : null;
    return {
      select: async () => result,
      then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    };
  };

  User.create = async ({ name, email, password }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();
    const newUser = {
      _id: new mongoose.Types.ObjectId(),
      name,
      email,
      password: hashedPassword,
      headline: '',
      targetRole: '',
      location: '',
      bio: '',
      createdAt: now,
      updatedAt: now,
    };
    usersStore.push(newUser);
    return makeUserDoc(newUser);
  };

  User.findById = (id) => ({
    select: async () => {
      const found = usersStore.find((u) => u._id.toString() === id.toString());
      return found ? makeUserDoc(found) : null;
    },
  });

  Application.create = async (payload) => {
    const now = new Date();
    const newApp = {
      _id: new mongoose.Types.ObjectId(),
      ...payload,
      applicationDate: new Date(payload.applicationDate),
      createdAt: now,
      updatedAt: now,
    };
    appsStore.push(newApp);
    return newApp;
  };

  Application.find = (query = {}) => {
    let filtered = appsStore.filter((item) => {
      if (query.userId && item.userId.toString() !== query.userId.toString()) {
        return false;
      }
      if (query.status && item.status !== query.status) {
        return false;
      }
      if (query.jobType && item.jobType !== query.jobType) {
        return false;
      }
      if (query.$or) {
        const matchesOr = query.$or.some((cond) => {
          const [[field, regex]] = Object.entries(cond);
          return regex.test(item[field] || '');
        });
        if (!matchesOr) return false;
      }
      return true;
    });

    const chain = {
      sort(sortObj) {
        const dir = sortObj.applicationDate === 1 ? 1 : -1;
        filtered = [...filtered].sort(
          (a, b) => (new Date(a.applicationDate) - new Date(b.applicationDate)) * dir
        );
        return chain;
      },
      limit(n) {
        filtered = filtered.slice(0, n);
        return Promise.resolve(filtered);
      },
      then(resolve, reject) {
        return Promise.resolve(filtered).then(resolve, reject);
      },
    };
    return chain;
  };

  Application.findById = async (id) => {
    const found = appsStore.find((a) => a._id.toString() === id.toString());
    return found ? makeAppDoc(found) : null;
  };

  Application.aggregate = async (pipeline) => {
    const matchStage = pipeline.find((s) => s.$match);
    const groupStage = pipeline.find((s) => s.$group);
    const userId = matchStage?.$match?.userId;
    const field = groupStage?.$group?._id?.replace('$', '');

    const counts = new Map();
    for (const item of appsStore) {
      if (userId && item.userId.toString() !== userId.toString()) continue;
      const key = item[field];
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([_id, count]) => ({ _id, count }));
  };

  const { server, baseUrl } = await startTestServer();
  t.after(() => {
    server.close();
    Object.assign(User, originalUserMethods);
    Object.assign(Application, originalAppMethods);
  });

  // 1. Health check & 404 check
  const health = await requestJson(baseUrl, '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.success, true);

  const notFound = await requestJson(baseUrl, '/api/does-not-exist');
  assert.equal(notFound.status, 404);

  // 2. Protected route rejects unauthenticated access
  const unauth = await requestJson(baseUrl, '/api/applications');
  assert.equal(unauth.status, 401);

  // 3. Register User 1 & verify password never exposed
  const reg1 = await requestJson(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(reg1.status, 201);
  assert.ok(reg1.data.token);
  assert.equal(reg1.data.user.password, undefined);
  const token1 = reg1.data.token;

  // Duplicate email rejected with 409
  const dupReg = await requestJson(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Priya Clone',
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(dupReg.status, 409);

  // 4. Login validation & invalid credentials
  const badLogin = await requestJson(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'priya@example.com', password: 'wrong' }),
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await requestJson(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.data.token);

  // 5. GET /api/auth/me
  const me = await requestJson(baseUrl, '/api/auth/me', {
    headers: { Authorization: `Bearer ${token1}` },
  });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, 'priya@example.com');
  assert.equal(me.data.user.password, undefined);

  // 6. Create 2 applications
  const create1 = await requestJson(baseUrl, '/api/applications', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({
      companyName: 'Vercel',
      jobRole: 'Frontend Engineer Intern',
      jobType: 'Internship',
      location: 'Remote',
      applicationDate: '2026-12-10',
      status: 'Interview',
      companyWebsite: 'https://vercel.com',
      description: 'Next.js and React UI work',
      notes: 'Technical screen next week',
    }),
  });
  assert.equal(create1.status, 201);
  const app1Id = create1.data.application._id;

  const create2 = await requestJson(baseUrl, '/api/applications', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({
      companyName: 'Stripe',
      jobRole: 'Software Engineer',
      jobType: 'Full-time',
      location: 'Bengaluru',
      applicationDate: '2026-12-05',
      status: 'Applied',
    }),
  });
  assert.equal(create2.status, 201);

  // 7. Search, filter, sort
  const searchRes = await requestJson(
    baseUrl,
    '/api/applications?search=Vercel&status=Interview&jobType=Internship',
    { headers: { Authorization: `Bearer ${token1}` } }
  );
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.data.count, 1);
  assert.equal(searchRes.data.applications[0].companyName, 'Vercel');

  const sortOldest = await requestJson(
    baseUrl,
    '/api/applications?sort=oldest',
    { headers: { Authorization: `Bearer ${token1}` } }
  );
  assert.equal(sortOldest.status, 200);
  assert.equal(sortOldest.data.applications[0].companyName, 'Stripe');

  // 8. Invalid ObjectId returns 400
  const invalidId = await requestJson(baseUrl, '/api/applications/invalid-id', {
    headers: { Authorization: `Bearer ${token1}` },
  });
  assert.equal(invalidId.status, 400);

  // 9. Register User 2 and ensure User 2 cannot access User 1's application (403)
  const reg2 = await requestJson(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Other User',
      email: 'other@example.com',
      password: 'password123',
    }),
  });
  const token2 = reg2.data.token;

  const forbidden = await requestJson(baseUrl, `/api/applications/${app1Id}`, {
    headers: { Authorization: `Bearer ${token2}` },
  });
  assert.equal(forbidden.status, 403);

  // 10. Update application status & verify dashboard stats
  const updateRes = await requestJson(baseUrl, `/api/applications/${app1Id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({ status: 'Selected', notes: 'Received offer!' }),
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.data.application.status, 'Selected');

  const statsRes = await requestJson(baseUrl, '/api/dashboard/stats', {
    headers: { Authorization: `Bearer ${token1}` },
  });
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.data.stats.total, 2);
  assert.equal(statsRes.data.stats.selected, 1);
  assert.equal(statsRes.data.stats.applied, 1);
  assert.equal(statsRes.data.recentApplications.length, 2);

  // 11. Profile update
  const profileRes = await requestJson(baseUrl, '/api/users/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token1}` },
    body: JSON.stringify({
      name: 'Priya S.',
      targetRole: 'MERN Stack Developer',
      location: 'Remote',
    }),
  });
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.data.user.name, 'Priya S.');
  assert.equal(profileRes.data.user.targetRole, 'MERN Stack Developer');

  // 12. Delete application & verify 404 afterwards
  const delRes = await requestJson(baseUrl, `/api/applications/${app1Id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token1}` },
  });
  assert.equal(delRes.status, 200);

  const afterDel = await requestJson(baseUrl, `/api/applications/${app1Id}`, {
    headers: { Authorization: `Bearer ${token1}` },
  });
  assert.equal(afterDel.status, 404);
});
