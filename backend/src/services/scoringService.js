export function computeTopicBreakdown(answersSummary) {
    const topicMap = new Map();

    for (const item of answersSummary) {
        const topic = item.topic || 'General';
        if (!topicMap.has(topic)) {
            topicMap.set(topic, { topic, correct: 0, total: 0 });
        }
        const entry = topicMap.get(topic);
        entry.total += 1;
        if (item.is_correct) {
            entry.correct += 1;
        }
    }

    return Array.from(topicMap.values()).map((entry) => ({
        topic: entry.topic,
        correct: entry.correct,
        total: entry.total,
        percentage: entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0,
    }));
}

export function gradeAttempt(questions, submittedAnswers = []) {
    const answerMap = new Map();
    if (Array.isArray(submittedAnswers)) {
        for (const ans of submittedAnswers) {
            if (ans?.question_id) {
                answerMap.set(String(ans.question_id), ans.selected_option_id ? String(ans.selected_option_id) : null);
            }
        }
    }

    let earned_points = 0;
    let total_points = 0;
    let correct_count = 0;

    const answers_summary = questions.map((q) => {
        const qId = String(q._id);
        const pointsPossible = q.points || 1;
        total_points += pointsPossible;

        const correctOption = q.options.find((o) => o.is_correct);
        const selectedId = answerMap.get(qId) || null;
        const selectedOption = selectedId
            ? q.options.find((o) => String(o._id) === selectedId)
            : null;

        const is_correct = Boolean(
            selectedOption && correctOption && String(selectedOption._id) === String(correctOption._id)
        );

        const points_earned = is_correct ? pointsPossible : 0;
        earned_points += points_earned;
        if (is_correct) correct_count += 1;

        return {
            question: q._id,
            content: q.content,
            topic: q.topic || 'General',
            selected_option_id: selectedOption ? selectedOption._id : null,
            selected_option_text: selectedOption ? selectedOption.text : '',
            correct_option_id: correctOption._id,
            correct_option_text: correctOption.text,
            is_correct,
            points_earned,
            points_possible: pointsPossible,
        };
    });

    const score = total_points > 0 ? Math.round((earned_points / total_points) * 100) : 0;
    const badge_awarded = score >= 80;
    const topic_breakdown = computeTopicBreakdown(answers_summary);

    return {
        score,
        earned_points,
        total_points,
        total_questions: questions.length,
        correct_count,
        badge_awarded,
        topic_breakdown,
        answers_summary,
    };
}