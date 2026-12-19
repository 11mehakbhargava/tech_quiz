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
import Recommendation from '../src/models/recommendation.js';
import { connectTestDB, clearTestDB, closeTestDB } from './helpers/testDb.js';

let studentToken;
let recruiterToken;
let otherRecruiterToken;
let category;
let quiz;
let question;

test.before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    await connectTestDB();
    await Recommendation.syncIndexes();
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
        username: 'Mehak',
        email: 'mehak@techquiz.com',
        role: 'student',
        password_hash,
    });
    const recruiter = await User.create({
        username: 'HR One',
        email: 'hr1@company.com',
        role: 'recruiter',
        password_hash,
    });
    const otherRecruiter = await User.create({
        username: 'HR Two',
        email: 'hr2@company.com',
        role: 'recruiter',
        password_hash,
    });

    studentToken = jwt.sign(
        { user_id: student._id.toString(), role: 'student' },
        process.env.JWT_SECRET
    );
    recruiterToken = jwt.sign(
        { user_id: recruiter._id.toString(), role: 'recruiter' },
        process.env.JWT_SECRET
    );
    otherRecruiterToken = jwt.sign(
        { user_id: otherRecruiter._id.toString(), role: 'recruiter' },
        process.env.JWT_SECRET
    );

    category = await Category.create({ name: 'React.js' });
    quiz = await Quiz.create({
        title: 'React Mastery',
        category: category._id,
        created_by: admin._id,
        time_limit: 15,
        difficulty: 'Advanced',
    });
    question = await Question.create({
        quiz: quiz._id,
        content: 'React uses a virtual DOM.',
        topic: 'Core',
        points: 10,
        type: 'true_false',
        options: [
            { text: 'True', is_correct: true },
            { text: 'False', is_correct: false },
        ],
    });
});

test.afterEach(async () => {
    await clearTestDB();
});

test.after(async () => {
    await closeTestDB();
});

test('quiz submit recommends matching jobs, backfill works on new job, and apply status is never overwritten', async () => {
    // Recruiter posts 1 high-cutoff job (90%) and 1 matching job (80%)
    await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
            title: 'Senior React Dev',
            company_name: 'TechCorp',
            category: category._id,
            min_cutoff_score: 90,
            experience_level: '2+ yrs',
            location: 'Remote',
        });

    await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
            title: 'React Engineer',
            company_name: 'TechCorp',
            category: category._id,
            min_cutoff_score: 80,
            experience_level: 'Fresher',
            location: 'Indore',
        });

    // Student submits quiz with 100%
    const startRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

    const correctOpt = question.options.find((o) => o.is_correct)._id;
    const submitRes = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
            attempt_id: startRes.body.attempt.id,
            answers: [{ question_id: question._id, selected_option_id: correctOpt }],
        });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.recommendations.length, 2);

    // Student applies to first recommendation
    const recId = submitRes.body.recommendations[0]._id;
    const applyRes = await request(app)
        .post(`/api/recommendations/${recId}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(applyRes.status, 200);
    assert.equal(applyRes.body.recommendation.status, 'applied');

    // Recruiter posts a NEW job AFTER student took the quiz -> backfill should match!
    const newJobRes = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
            title: 'Frontend Intern',
            company_name: 'StartupX',
            category: category._id,
            min_cutoff_score: 70,
            experience_level: 'Intern',
            location: 'Bhopal',
        });
    assert.equal(newJobRes.status, 201);
    assert.equal(newJobRes.body.backfilled_count, 1);

    // Recruiter updates existing job -> applied status must NOT be overwritten
    const jobToUpdate = submitRes.body.recommendations[0].job;
    await request(app)
        .patch(`/api/jobs/${jobToUpdate}`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ min_cutoff_score: 75 });

    const myRecs = await request(app)
        .get('/api/recommendations/my')
        .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(myRecs.body.recommendations.length, 3);
    const appliedRec = myRecs.body.recommendations.find((r) => r._id === recId);
    assert.equal(appliedRec.status, 'applied');

    // Recruiter sees both applied_candidates and verified_talent_pool
    const candRes = await request(app)
        .get('/api/recruiter/candidates')
        .set('Authorization', `Bearer ${recruiterToken}`);
    assert.equal(candRes.status, 200);
    assert.equal(candRes.body.applied_candidates.length, 1);
    assert.equal(candRes.body.verified_talent_pool.length, 1);

    // Other recruiter cannot update status (403)
    const forbiddenRes = await request(app)
        .patch(`/api/recommendations/${recId}/status`)
        .set('Authorization', `Bearer ${otherRecruiterToken}`)
        .send({ status: 'shortlisted' });
    assert.equal(forbiddenRes.status, 403);

    // Owning recruiter shortlists candidate with note
    const shortlistRes = await request(app)
        .patch(`/api/recommendations/${recId}/status`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ status: 'shortlisted', recruiter_note: 'Interview on Monday 11 AM' });
    assert.equal(shortlistRes.status, 200);
    assert.equal(shortlistRes.body.recommendation.status, 'shortlisted');
    assert.equal(shortlistRes.body.recommendation.recruiter_note, 'Interview on Monday 11 AM');
});