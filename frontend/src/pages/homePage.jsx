import { Link } from 'react-router-dom';

const OFFERS = [
    {
        title: 'Notes & Courses',
        desc: 'Concise programming notes and structured learning paths for React, Node.js, Python & Cloud.',
        items: ['Modern JavaScript & React', 'Node.js & Express APIs', 'Python Placement Prep', 'Cloud Fundamentals'],
        linkText: 'Explore Courses →',
        to: '/resources',
    },
    {
        title: 'Roadmaps',
        desc: 'Step-by-step career roadmaps to guide your preparation from basics to interview ready.',
        items: ['Frontend Developer', 'Backend Developer', 'Full Stack MERN Path', 'Cloud & DevOps'],
        linkText: 'Explore Roadmaps →',
        to: '/resources',
    },
    {
        title: 'Practice Sessions',
        desc: 'Unlimited topic-wise practice quizzes with instant answer explanations and zero pressure.',
        items: ['React Hooks & State', 'REST APIs & Auth', 'Topic-Wise Skill Gap', 'Instant Review'],
        linkText: 'Start Practicing →',
        to: '/practice',
    },
    {
        title: 'Verified Jobs',
        desc: 'Take official assessments, earn 80%+ Verified Skill Badges, and apply to matched jobs in 1 click.',
        items: ['Fresher & Dev Openings', 'Cutoff-Based Matching', 'Verified Skill Badges', 'Live Recruiter Status'],
        linkText: 'Explore Jobs →',
        to: '/jobs',
    },
];

export default function HomePage() {
    return (
        <div className="bg-[#060913] text-white">
            {/* Hero Section */}
            <section className="max-w-4xl mx-auto px-4 pt-16 pb-14 text-center space-y-6">
                <span className="inline-block text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-[#0e1525] px-4 py-1 rounded-full">
                    @techquiz.platform
                </span>

                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
                    Learn to <span className="text-emerald-400">Code</span>,<br />
                    Build Your <span className="text-amber-400">Future</span>
                </h1>

                <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                    Your go-to platform for programming notes, career roadmaps, practice sessions, verified assessments, and skill-matched job openings.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                        to="/practice"
                        className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
                    >
                        Start Practicing
                    </Link>
                    <Link
                        to="/assessments"
                        className="px-5 py-2.5 rounded-lg border border-slate-700 bg-[#0e1525] hover:border-emerald-500/60 text-white font-semibold text-sm transition"
                    >
                        Explore Assessments →
                    </Link>
                </div>

                {/* Developer Code Card */}
                <div className="max-w-lg mx-auto mt-8 text-left bg-[#0e1525] border border-slate-800 rounded-xl p-6 font-mono text-xs sm:text-sm text-emerald-400 leading-relaxed shadow-xl">
                    <div>const developer = {'{'}</div>
                    <div className="pl-5">passion: &quot;infinite&quot;,</div>
                    <div className="pl-5">learning: true,</div>
                    <div className="pl-5">platform: &quot;TECHQUIZ&quot;</div>
                    <div>{'}'};</div>
                </div>
            </section>

            {/* What We Offer */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
                <div className="text-center space-y-2">
                    <h2 className="text-3xl font-extrabold text-emerald-400">What We Offer</h2>
                    <p className="text-sm text-slate-400">
                        Everything you need to kickstart and grow your programming career.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {OFFERS.map((card) => (
                        <div
                            key={card.title}
                            className="bg-[#0e1525] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-6 flex flex-col justify-between transition"
                        >
                            <div>
                                <h3 className="text-lg font-bold text-white mb-2">{card.title}</h3>
                                <p className="text-xs text-slate-400 leading-relaxed mb-4">{card.desc}</p>
                                <ul className="space-y-1.5 text-xs text-slate-300 mb-5">
                                    {card.items.map((item) => (
                                        <li key={item} className="flex items-center gap-2">
                                            <span className="text-emerald-400">▸</span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Link to={card.to} className="text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                                {card.linkText}
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats Strip */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
                        <div className="text-3xl font-extrabold text-emerald-400">4+</div>
                        <div className="text-xs text-slate-400 mt-1">Tech Domains</div>
                    </div>
                    <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
                        <div className="text-3xl font-extrabold text-emerald-400">80%+</div>
                        <div className="text-xs text-slate-400 mt-1">Verified Badge Cutoff</div>
                    </div>
                    <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
                        <div className="text-3xl font-extrabold text-emerald-400">1-Click</div>
                        <div className="text-xs text-slate-400 mt-1">Job Applications</div>
                    </div>
                    <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
                        <div className="text-3xl font-extrabold text-emerald-400">100%</div>
                        <div className="text-xs text-slate-400 mt-1">Free Practice &amp; Notes</div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-800/80 mt-10 py-8 text-center text-xs text-slate-500">
                © 2026 TECHQUIZ. All rights Reserved.
            </footer>
        </div>
    );
}