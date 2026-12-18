import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { Webhook } from 'svix';
import app from '../src/app.js';
import User from '../src/models/user.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

const TEST_WEBHOOK_SECRET = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw';

test.before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    process.env.SVIX_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;
    await connectTestDB();
    await User.syncIndexes();
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('register creates student and recruiter accounts without leaking password_hash', async () => {
    const studentRes = await request(app).post('/api/auth/register').send({
        username: 'Aarav',
        email: 'aarav@example.com',
        password: 'password123',
        role: 'student',
    });
    assert.equal(studentRes.status, 201);
    assert.ok(studentRes.body.token);
    assert.equal(studentRes.body.user.role, 'student');
    assert.equal(studentRes.body.user.password_hash, undefined);

    const recruiterRes = await request(app).post('/api/auth/register').send({
        username: 'Priya HR',
        email: 'priya@company.com',
        password: 'password123',
        role: 'recruiter',
    });
    assert.equal(recruiterRes.status, 201);
    assert.equal(recruiterRes.body.user.role, 'recruiter');
});

test('register rejects public admin signup with 403', async () => {
    const res = await request(app).post('/api/auth/register').send({
        username: 'Hacker',
        email: 'hacker@example.com',
        password: 'password123',
        role: 'admin',
    });
    assert.equal(res.status, 403);
});

test('login returns JWT and GET /api/auth/me returns profile', async () => {
    await request(app).post('/api/auth/register').send({
        username: 'Mehak',
        email: 'mehak@example.com',
        password: 'password123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
        email: 'mehak@example.com',
        password: 'password123',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'mehak@example.com');

    const noTokenRes = await request(app).get('/api/auth/me');
    assert.equal(noTokenRes.status, 401);
});

test('passwordless webhook-synced user gets clear 401 on password login', async () => {
    await User.create({
        username: 'Synced User',
        email: 'synced@example.com',
        role: 'student',
        external_id: 'ext_123',
    });

    const res = await request(app).post('/api/auth/login').send({
        email: 'synced@example.com',
        password: 'password123',
    });
    assert.equal(res.status, 401);
    assert.match(res.body.message, /webhook/i);
});

test('Svix webhook verifies signature and handles Clerk-style and flat payloads', async () => {
    const wh = new Webhook(TEST_WEBHOOK_SECRET);
    const now = new Date();

    const clerkPayload = JSON.stringify({
        type: 'user.created',
        data: {
            id: 'clerk_user_1',
            email_addresses: [{ email_address: 'clerk@example.com' }],
            username: 'clerk_user',
            public_metadata: { role: 'recruiter' },
        },
    });
    const clerkSig = wh.sign('msg_1', now, clerkPayload);
    const ts = Math.floor(now.getTime() / 1000).toString();

    const res1 = await request(app)
        .post('/webhook')
        .set('Content-Type', 'application/json')
        .set('svix-id', 'msg_1')
        .set('svix-timestamp', ts)
        .set('svix-signature', clerkSig)
        .send(clerkPayload);
    assert.equal(res1.status, 200);
    assert.equal(res1.body.user.role, 'recruiter');

    const flatPayload = JSON.stringify({
        external_id: 'flat_user_2',
        email: 'flat@example.com',
        username: 'flat_user',
        role: 'admin', // should be downgraded safely to student
    });
    const flatSig = wh.sign('msg_2', now, flatPayload);

    const res2 = await request(app)
        .post('/webhook')
        .set('Content-Type', 'application/json')
        .set('svix-id', 'msg_2')
        .set('svix-timestamp', ts)
        .set('svix-signature', flatSig)
        .send(flatPayload);
    assert.equal(res2.status, 200);
    assert.equal(res2.body.user.role, 'student');

    const badRes = await request(app)
        .post('/webhook')
        .set('Content-Type', 'application/json')
        .set('svix-id', 'msg_bad')
        .set('svix-timestamp', ts)
        .set('svix-signature', 'v1,invalidsignature')
        .send(flatPayload);
    assert.equal(badRes.status, 400);
});