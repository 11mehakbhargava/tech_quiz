import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

test.before(async () => {
    await connectTestDB();
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('GET /api/health returns 200 with ok status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
});