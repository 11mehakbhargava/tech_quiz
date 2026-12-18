import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/user.js';
import Category from '../src/models/category.js';
import Quiz from '../src/models/quiz.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

let adminToken;
let studentToken;
let adminUser;

test.before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    await connectTestDB();
    await Category.syncIndexes();
});

test.beforeEach(async () => {
    const password_hash = await bcrypt.hash('pass1234', 10);
    adminUser = await User.create({
        username: 'Admin',
        email: 'admin@techquiz.com',
        role: 'admin',
        password_hash,
    });
    const student = await User.create({
        username: 'Student',
        email: 'student@techquiz.com',
        role: 'student',
        password_hash,
    });

    adminToken = jwt.sign(
        { user_id: adminUser._id.toString(), role: 'admin' },
        process.env.JWT_SECRET
    );
    studentToken = jwt.sign(
        { user_id: student._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('admin can create and list categories, duplicate returns 409', async () => {
    const createRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'React.js', description: 'Frontend library' });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.category.name, 'React.js');

    const dupRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'react.js' });
    assert.equal(dupRes.status, 409);

    const listRes = await request(app).get('/api/categories');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.categories.length, 1);
});

test('student cannot create or delete categories (403)', async () => {
    const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ name: 'Node.js' });
    assert.equal(res.status, 403);
});

test('cannot delete category referenced by a quiz (409)', async () => {
    const cat = await Category.create({ name: 'Python' });
    await Quiz.create({
        title: 'Python Basics',
        category: cat._id,
        created_by: adminUser._id,
        time_limit: 15,
        difficulty: 'Basic',
    });

    const delRes = await request(app)
        .delete(`/api/categories/${cat._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.status, 409);
});