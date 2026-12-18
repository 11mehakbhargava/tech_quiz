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
import QuizAttempt from '../src/models/quizAttempt.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

let studentToken;
let otherStudentToken;
let quiz;
let questions;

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
        username: 'Student One',
        email: 's1@techquiz.com',
        role: 'student',
        password_hash,
    });
    const other = await User.create({
        username: 'Student Two',
        email: 's2@techquiz.com',
        role: 'student',
        password_hash,
    });

    studentToken = jwt.sign(
        { user_id: student._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );
    otherStudentToken = jwt.sign(
        { user_id: other._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );

    const cat = await Category.create({ name: 'Node.js' });
    quiz = await Quiz.create({
        title: 'Node Core',
        category: cat._id,
        created_by: admin._id,
        time_limit: 10,
        difficulty: 'Intermediate',
        cooldown_days: 180,
    });

    questions = await Question.insertMany([
        {
            quiz: quiz._id,
            content: 'Which module handles file paths?',
            topic: 'Core Modules',
            points: 4,
            options: [
                { text: 'path', is_correct: true },
                { text: 'url', is_correct: false },
            ],
        },
        {
            quiz: quiz._id,
            content: 'Express is a framework for Node.js',
            topic: 'Express',
            points: 1,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
    ]);
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('start hides is_correct and refresh resumes same expires_at', async () => {
    const res1 = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(res1.status, 200);
    assert.equal(res1.body.questions.length, 2);
    assert.equal(res1.body.questions[0].options[0].is_correct, undefined);

    const res2 = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(res2.status, 200);
    assert.equal(res2.body.attempt.id, res1.body.attempt.id);
    assert.equal(res2.body.attempt.expires_at, res1.body.attempt.expires_at);
});

test('submit grades server-side, awards badge >=80, computes topic breakdown, and locks cooldown', async () => {
    const startRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

    const q1Correct = questions[0].options.find((o) => o.is_correct)._id;
    const q2Wrong = questions[1].options.find((o) => !o.is_correct)._id;

    const submitRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
            attempt_id: startRes.body.attempt.id,
            answers: [
                { question_id: questions[0]._id, selected_option_id: q1Correct },
                { question_id: questions[1]._id, selected_option_id: q2Wrong },
            ],
        });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.result.score, 80); // 4/5 = 80%
    assert.equal(submitRes.body.result.badge_awarded, true);
    assert.equal(submitRes.body.result.topic_breakdown.length, 2);
    assert.ok(submitRes.body.result.answers_summary[1].correct_option_text);

    // Cooldown lock blocks immediate retake
    const retakeRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(retakeRes.status, 403);
    assert.ok(retakeRes.body.next_eligible_at);

    // Other student cannot read this result
    const otherRes = await request(app)
        .get(`/api/results/${submitRes.body.result._id}`)
        .set('Authorization', `Bearer ${otherStudentToken}`);
    assert.equal(otherRes.status, 403);
});

test('late submission after expires_at + 30s still saves Result and enforces cooldown', async () => {
    const startRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

    await QuizAttempt.findByIdAndUpdate(startRes.body.attempt.id, {
        expires_at: new Date(Date.now() - 120 * 1000),
    });

    const submitRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ attempt_id: startRes.body.attempt.id, answers: [] });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.was_late, true);
    assert.equal(submitRes.body.result.score, 0);

    const retakeRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(retakeRes.status, 403);
});