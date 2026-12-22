import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/user.js';
import Category from '../models/category.js';
import Quiz from '../models/quiz.js';
import Question from '../models/question.js';
import QuizAttempt from '../models/quizAttempt.js';
import Result from '../models/result.js';
import Job from '../models/job.js';
import Recommendation from '../models/recommendation.js';
import Resource from '../models/resource.js';
import { gradeAttempt } from '../services/scoringService.js';
import { generateRecommendationsForResult } from '../services/recommendationService.js';

export async function seedDatabase() {
    await Promise.all([
        Recommendation.deleteMany({}),
        Job.deleteMany({}),
        Result.deleteMany({}),
        QuizAttempt.deleteMany({}),
        Question.deleteMany({}),
        Quiz.deleteMany({}),
        Category.deleteMany({}),
        User.deleteMany({}),
        Resource.deleteMany({}),
    ]);

    const [adminHash, recruiterHash, studentHash] = await Promise.all([
        bcrypt.hash('Admin@123', 10),
        bcrypt.hash('Recruiter@123', 10),
        bcrypt.hash('Student@123', 10),
    ]);

    const admin = await User.create({
        username: 'TechQuiz Admin',
        email: 'admin@techquiz.com',
        role: 'admin',
        password_hash: adminHash,
    });

    const [recruiter1, recruiter2] = await User.create([
        {
            username: 'Priya Sharma (TCS)',
            email: 'hr.tcs@techquiz.com',
            role: 'recruiter',
            password_hash: recruiterHash,
        },
        {
            username: 'Rahul Verma (Accenture)',
            email: 'hr.accenture@techquiz.com',
            role: 'recruiter',
            password_hash: recruiterHash,
        },
    ]);

    const [mehak, aarav] = await User.create([
        {
            username: 'Mehak Bhargava',
            email: 'mehak@techquiz.com',
            role: 'student',
            password_hash: studentHash,
        },
        {
            username: 'Aarav Patel',
            email: 'aarav@techquiz.com',
            role: 'student',
            password_hash: studentHash,
        },
    ]);

    const [reactCat, nodeCat, pythonCat, cloudCat] = await Category.create([
        { name: 'React.js', description: 'Modern frontend components, hooks, and state management' },
        { name: 'Node.js', description: 'Server-side JavaScript, Express REST APIs, and async I/O' },
        { name: 'Python', description: 'Core Python, data structures, and backend scripting' },
        { name: 'Cloud Computing', description: 'Cloud fundamentals, containers, and deployment' },
    ]);

    const reactQuiz = await Quiz.create({
        title: 'React.js Fundamentals',
        category: reactCat._id,
        created_by: admin._id,
        time_limit: 10,
        difficulty: 'Basic',
        cooldown_days: 180,
        is_published: true,
    });

    const nodeQuiz = await Quiz.create({
        title: 'Node.js & Express APIs',
        category: nodeCat._id,
        created_by: admin._id,
        time_limit: 15,
        difficulty: 'Intermediate',
        cooldown_days: 180,
        is_published: true,
    });

    const pythonQuiz = await Quiz.create({
        title: 'Python Problem Solving',
        category: pythonCat._id,
        created_by: admin._id,
        time_limit: 15,
        difficulty: 'Intermediate',
        cooldown_days: 365,
        is_published: true,
    });

    const cloudQuiz = await Quiz.create({
        title: 'Cloud Architecture & DevOps',
        category: cloudCat._id,
        created_by: admin._id,
        time_limit: 20,
        difficulty: 'Advanced',
        cooldown_days: 365,
        is_published: true,
    });

    const reactQuestions = await Question.insertMany([
        {
            quiz: reactQuiz._id,
            content: 'Which hook is used to manage local component state in React?',
            topic: 'Hooks',
            points: 2,
            type: 'single',
            options: [
                { text: 'useState', is_correct: true },
                { text: 'useClass', is_correct: false },
                { text: 'useRoute', is_correct: false },
                { text: 'useStore', is_correct: false },
            ],
        },
        {
            quiz: reactQuiz._id,
            content: 'What does JSX stand for?',
            topic: 'JSX & Syntax',
            points: 2,
            type: 'single',
            options: [
                { text: 'JavaScript XML', is_correct: true },
                { text: 'Java Syntax Extension', is_correct: false },
                { text: 'JSON Exchange', is_correct: false },
                { text: 'JavaScript XHR', is_correct: false },
            ],
        },
        {
            quiz: reactQuiz._id,
            content: 'React uses a Virtual DOM to optimize UI updates.',
            topic: 'Rendering',
            points: 2,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
        {
            quiz: reactQuiz._id,
            content: 'Which prop is required when rendering lists in React?',
            topic: 'Lists & Keys',
            points: 2,
            type: 'single',
            options: [
                { text: 'key', is_correct: true },
                { text: 'indexId', is_correct: false },
                { text: 'refId', is_correct: false },
                { text: 'itemKey', is_correct: false },
            ],
        },
        {
            quiz: reactQuiz._id,
            content: 'Which hook runs side effects like API calls after render?',
            topic: 'Hooks',
            points: 2,
            type: 'single',
            options: [
                { text: 'useEffect', is_correct: true },
                { text: 'useMemo', is_correct: false },
                { text: 'useReducer', is_correct: false },
                { text: 'useRef', is_correct: false },
            ],
        },
    ]);

    await Question.insertMany([
        {
            quiz: nodeQuiz._id,
            content: 'Which middleware parses incoming JSON request bodies in Express?',
            topic: 'Express Middleware',
            points: 2,
            type: 'single',
            options: [
                { text: 'express.json()', is_correct: true },
                { text: 'express.parse()', is_correct: false },
                { text: 'express.body()', is_correct: false },
                { text: 'express.url()', is_correct: false },
            ],
        },
        {
            quiz: nodeQuiz._id,
            content: 'Node.js executes JavaScript on a single-threaded event loop.',
            topic: 'Event Loop',
            points: 2,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
        {
            quiz: nodeQuiz._id,
            content: 'Which HTTP status code indicates Unauthorized access?',
            topic: 'REST & Auth',
            points: 2,
            type: 'single',
            options: [
                { text: '401', is_correct: true },
                { text: '201', is_correct: false },
                { text: '404', is_correct: false },
                { text: '500', is_correct: false },
            ],
        },
        {
            quiz: pythonQuiz._id,
            content: 'Which data type in Python is immutable?',
            topic: 'Data Types',
            points: 2,
            type: 'single',
            options: [
                { text: 'tuple', is_correct: true },
                { text: 'list', is_correct: false },
                { text: 'dict', is_correct: false },
                { text: 'set', is_correct: false },
            ],
        },
        {
            quiz: pythonQuiz._id,
            content: 'Python uses indentation to define code blocks.',
            topic: 'Syntax',
            points: 2,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
        {
            quiz: cloudQuiz._id,
            content: 'Which service model provides virtualized servers over the internet?',
            topic: 'Cloud Models',
            points: 2,
            type: 'single',
            options: [
                { text: 'IaaS', is_correct: true },
                { text: 'SaaS', is_correct: false },
                { text: 'PaaS', is_correct: false },
                { text: 'DBaaS', is_correct: false },
            ],
        },
        {
            quiz: cloudQuiz._id,
            content: 'Docker containers share the host OS kernel.',
            topic: 'Containers',
            points: 2,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
    ]);

    await Job.create([
        {
            recruiter: recruiter1._id,
            category: reactCat._id,
            title: 'Frontend React Developer',
            company_name: 'TCS Digital',
            min_cutoff_score: 70,
            experience_level: 'Fresher (0-1 yr)',
            location: 'Indore / Pune',
        },
        {
            recruiter: recruiter2._id,
            category: nodeCat._id,
            title: 'Node.js Backend Associate',
            company_name: 'Accenture',
            min_cutoff_score: 75,
            experience_level: 'Fresher (0-2 yrs)',
            location: 'Bengaluru',
        },
        {
            recruiter: recruiter1._id,
            category: pythonCat._id,
            title: 'Python Automation Engineer',
            company_name: 'TCS Ninja',
            min_cutoff_score: 80,
            experience_level: 'Fresher',
            location: 'Bhopal',
        },
        {
            recruiter: recruiter2._id,
            category: cloudCat._id,
            title: 'Junior Cloud Engineer',
            company_name: 'Accenture Cloud',
            min_cutoff_score: 85,
            experience_level: '1-2 yrs',
            location: 'Hyderabad',
        },
    ]);
    // Practice Session Quiz
    const practiceQuiz = await Quiz.create({
        title: 'React Hooks & State Practice',
        category: reactCat._id,
        created_by: admin._id,
        time_limit: 10,
        difficulty: 'Basic',
        mode: 'practice',
        is_published: true,
    });

    await Question.insertMany([
        {
            quiz: practiceQuiz._id,
            content: 'Which hook lets you run side effects in functional components?',
            topic: 'Hooks',
            points: 1,
            type: 'single',
            options: [
                { text: 'useEffect', is_correct: true },
                { text: 'useState', is_correct: false },
                { text: 'useMemo', is_correct: false },
                { text: 'useRef', is_correct: false },
            ],
        },
        {
            quiz: practiceQuiz._id,
            content: 'Props in React are read-only inside child components.',
            topic: 'Components',
            points: 1,
            type: 'true_false',
            options: [
                { text: 'True', is_correct: true },
                { text: 'False', is_correct: false },
            ],
        },
    ]);

    // Sample Courses, Notes & Roadmaps
    await Resource.create([
        {
            title: 'Frontend Developer Roadmap 2026',
            type: 'roadmap',
            category: reactCat._id,
            description: 'Step-by-step guide from HTML/CSS & JS to React, State Management, and Testing.',
            topics: ['HTML & CSS', 'Modern JavaScript', 'React Hooks & Router', 'Tailwind CSS'],
            url: 'https://react.dev/learn',
            created_by: admin._id,
        },
        {
            title: 'Node.js & Express REST API Notes',
            type: 'notes',
            category: nodeCat._id,
            description: 'Concise revision notes covering Express middleware, JWT auth, and MongoDB Mongoose.',
            topics: ['Event Loop', 'Express Routing', 'JWT & Bcrypt', 'Mongoose Schemas'],
            url: 'https://nodejs.org/en/learn',
            created_by: admin._id,
        },
        {
            title: 'Python Complete Placement Course',
            type: 'course',
            category: pythonCat._id,
            description: 'Structured learning path for Python fundamentals, OOP, and coding interview prep.',
            topics: ['Data Types & Loops', 'Functions & OOP', 'DSA Basics', 'File Handling'],
            url: 'https://docs.python.org/3/tutorial/',
            created_by: admin._id,
        },
        {
            title: 'Cloud & DevOps Career Path',
            type: 'roadmap',
            category: cloudCat._id,
            description: 'Master Linux, Docker containers, CI/CD pipelines, and cloud deployment.',
            topics: ['Linux CLI', 'Docker Containers', 'CI/CD Pipelines', 'Cloud Hosting'],
            url: 'https://docs.docker.com/get-started/',
            created_by: admin._id,
        },
    ]);

    // Pre-seed 1 completed attempt for Aarav so Recruiter & Admin dashboards have live data immediately
    const startedAt = new Date(Date.now() - 5 * 60 * 1000);
    const attempt = await QuizAttempt.create({
        user: aarav._id,
        quiz: reactQuiz._id,
        started_at: startedAt,
        expires_at: new Date(startedAt.getTime() + 10 * 60 * 1000),
        status: 'submitted',
    });

    const aaravAnswers = reactQuestions.map((q) => ({
        question_id: q._id,
        selected_option_id: q.options.find((o) => o.is_correct)._id,
    }));
    const graded = gradeAttempt(reactQuestions, aaravAnswers);
    const result = await Result.create({
        user: aarav._id,
        quiz: reactQuiz._id,
        attempt: attempt._id,
        ...graded,
        time_spent_seconds: 210,
        completed_at: new Date(),
    });
    await generateRecommendationsForResult(result);

    return { admin, mehak, aarav };
}

const isDirectRun =
    process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techquiz';
    connectDB(MONGO_URI)
        .then(() => seedDatabase())
        .then(() => {
            console.log('TECHQUIZ database seeded successfully!');
            console.log('Admin:     admin@techquiz.com / Admin@123');
            console.log('Recruiter: hr.tcs@techquiz.com / Recruiter@123');
            console.log('Recruiter: hr.accenture@techquiz.com / Recruiter@123');
            console.log('Student:   mehak@techquiz.com / Student@123');
            console.log('Student:   aarav@techquiz.com / Student@123');
            return mongoose.connection.close();
        })
        .catch((err) => {
            console.error('Seed failed:', err);
            process.exit(1);
        });
}