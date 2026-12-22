import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/user.js';
import { seedDatabase } from '../src/seed/seedData.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

test.before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    await connectTestDB();
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('seedDatabase creates exactly 1 admin and admin analytics returns accurate stats', async () => {
    const { admin, mehak } = await seedDatabase();
    // Calling seedDatabase a second time remains clean and idempotent
    await seedDatabase();

    const adminCount = await User.countDocuments({ role: 'admin' });
    assert.equal(adminCount, 1);

    const freshAdmin = await User.findOne({ email: admin.email });
    const freshStudent = await User.findOne({ email: mehak.email });

    const adminToken = jwt.sign(
        { user_id: freshAdmin._id.toString(), role: 'admin' },
        process.env.JWT_SECRET
    );
    const studentToken = jwt.sign(
        { user_id: freshStudent._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );

    const forbiddenRes = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(forbiddenRes.status, 403);

    const res = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.users.admins, 1);
    assert.equal(res.body.users.students, 2);
    assert.equal(res.body.users.recruiters, 2);
    assert.equal(res.body.categories, 4);
    assert.equal(res.body.quizzes.total, 5);
    assert.equal(res.body.attempts.total_results, 1);
    assert.equal(res.body.attempts.badge_rate_percentage, 100);
    assert.equal(res.body.jobs.total, 4);
});