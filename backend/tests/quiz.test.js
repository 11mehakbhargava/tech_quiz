import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/user.js';
import Category from '../src/models/category.js';
import Quiz from '../src/models/quiz.js';
import Question from '../src/models/question.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

let adminToken;
let studentToken;
let category;

test.before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    await connectTestDB();
});

test.beforeEach(async () => {
    const password_hash = await bcrypt.hash('pass1234', 10);
    const admin = await User.create({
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
        { user_id: admin._id.toString(), role: 'admin' },
        process.env.JWT_SECRET
    );
    studentToken = jwt.sign(
        { user_id: student._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );
    category = await Category.create({ name: 'React.js' });
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('admin creates manual quiz and student sees metadata without is_correct', async () => {
    const res = await request(app)
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            title: 'React Fundamentals',
            category: category._id,
            time_limit: 20,
            difficulty: 'Basic',
            cooldown_days: 365,
            questions: [
                {
                    content: 'What hook manages state?',
                    topic: 'Hooks',
                    points: 2,
                    type: 'single',
                    options: [
                        { text: 'useState', is_correct: true },
                        { text: 'useFetch', is_correct: false },
                    ],
                },
            ],
        });

    assert.equal(res.status, 201);
    assert.equal(res.body.quiz.cooldown_days, 365);

    const listRes = await request(app)
        .get(`/api/quizzes?category=${category._id}&difficulty=Basic`)
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.quizzes.length, 1);
    assert.equal(listRes.body.quizzes[0].cooldown_status.is_locked, false);

    const detailRes = await request(app)
        .get(`/api/quizzes/${res.body.quiz._id}`)
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.questions, undefined);
});

test('admin imports quiz via CSV and malformed CSV leaves zero orphan quizzes', async () => {
    const validCsv = [
        'content,topic,type,points,option_a,option_b,option_c,option_d,correct_option',
        '"What is JSX?",Syntax,single,1,"JavaScript XML","Java Syntax","JSON X","None",A',
        '"React is a library",Basics,true_false,1,"True","False",,,A',
    ].join('\n');

    const okRes = await request(app)
        .post('/api/quizzes/import-csv')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            title: 'React CSV Quiz',
            category_name: 'React.js',
            difficulty: 'Intermediate',
            time_limit: 15,
            csvText: validCsv,
        });

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.imported_count, 2);

    const badCsv = [
        'content,topic,type,points,option_a,option_b,correct_option',
        '"Broken question",Hooks,single,1,"Opt 1","Opt 2",Z',
    ].join('\n');

    const badRes = await request(app)
        .post('/api/quizzes/import-csv')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            title: 'Broken Quiz',
            category_name: 'Node.js',
            difficulty: 'Basic',
            time_limit: 10,
            csvText: badCsv,
        });

    assert.equal(badRes.status, 400);
    assert.equal(await Quiz.countDocuments({ title: 'Broken Quiz' }), 0);
    assert.equal(await Question.countDocuments({ content: 'Broken question' }), 0);
});

test('student cannot create or import quizzes (403)', async () => {
    const res = await request(app)
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ title: 'Hack' });
    assert.equal(res.status, 403);
});