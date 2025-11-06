/**
 * kids.js
 * Handles the Kids Corner, including content loading and the Islamic Quiz.
 */
import * as utils from '../utils.js';
import * as api from '../api.js';
import { state, setQuizState } from '../state.js';
import { updateModelChip } from '../core/ui.js';
import { kidsContent } from '../config/constants.js';

export function loadKidsContent() {
    const area = utils.$('#kidsContentArea');
    area.innerHTML = Object.values(kidsContent).map(channel => `<div class="content-partition"><h3>${channel.title}</h3><div class="grid">${channel.videos.map(video => `<div class="card story-card" data-video-id="${video.videoId}" data-title="${video.title}"><h4>${video.title}</h4></div>`).join('')}</div></div>`).join('');
}

export async function startQuiz() {
    const age = utils.$('#quizAge').value || 10;
    const quizArea = utils.$('#quizArea');
    quizArea.innerHTML = `<p>Generating a new quiz for you...</p>`;

    utils.$('#btnStartQuiz').disabled = true;
    utils.$('#quizAge').disabled = true;

    try {
        const prompt = `Generate 5 multiple-choice Islamic quiz questions suitable for a ${age}-year-old. Return the output as a valid JSON array of objects. Each object must have three keys: "q" (the question string), "o" (an array of 4 answer strings), and "a" (the string of the correct answer). Do not include any other text or explanation outside of the JSON array.`;
        const response = await api.callAI(prompt, state.userSettings, updateModelChip);

        const jsonString = response.substring(response.indexOf('['), response.lastIndexOf(']') + 1);
        const questions = JSON.parse(jsonString);

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("AI did not return valid questions.");
        }

        setQuizState({
            questions: questions,
            score: 0,
            currentQuestionIndex: 0,
            userAnswers: []
        });

        displayQuestion();

    } catch (error) {
        console.error("Quiz generation failed:", error);
        quizArea.innerHTML = `<p style="color: var(--danger);">[Error] Could not generate the quiz. Please try again.</p>`;
        utils.$('#btnStartQuiz').disabled = false;
        utils.$('#quizAge').disabled = false;
    }
}

function displayQuestion() {
    const quizArea = utils.$('#quizArea');
    const question = state.quizState.questions[state.quizState.currentQuestionIndex];

    quizArea.innerHTML = `
        <div class="quiz-progress">Question ${state.quizState.currentQuestionIndex + 1} of ${state.quizState.questions.length}</div>
        <h4 class="quiz-question">${question.q}</h4>
        <div class="quiz-options">
            ${question.o.map(option => `<button class="btn quiz-option">${option}</button>`).join('')}
        </div>
    `;

    document.querySelectorAll('.quiz-option').forEach(button => {
        button.addEventListener('click', () => handleAnswer(button.textContent));
    });
}

function handleAnswer(selectedAnswer) {
    const question = state.quizState.questions[state.quizState.currentQuestionIndex];
    const isCorrect = selectedAnswer === question.a;

    if (isCorrect) {
        setQuizState({ score: state.quizState.score + 1 });
    }

    const newUserAnswers = [...state.quizState.userAnswers, {
        question: question.q,
        selected: selectedAnswer,
        correct: question.a,
        isCorrect: isCorrect
    }];
    setQuizState({ userAnswers: newUserAnswers });


    const buttons = document.querySelectorAll('.quiz-option');
    buttons.forEach(button => {
        button.disabled = true;
        if (button.textContent === question.a) {
            button.classList.add('correct');
        } else if (button.textContent === selectedAnswer) {
            button.classList.add('incorrect');
        }
    });

    setTimeout(() => {
        setQuizState({ currentQuestionIndex: state.quizState.currentQuestionIndex + 1 });
        if (state.quizState.currentQuestionIndex < state.quizState.questions.length) {
            displayQuestion();
        } else {
            displayResults();
        }
    }, 1200);
}

function displayResults() {
    const quizArea = utils.$('#quizArea');
    quizArea.innerHTML = `
        <h3>Quiz Complete!</h3>
        <p class="quiz-final-score">You scored ${state.quizState.score} out of ${state.quizState.questions.length}</p>
        <div class="quiz-summary">
            ${state.quizState.userAnswers.map((answer, index) => `
                <div class="summary-item">
                    <p><b>Q${index + 1}:</b> ${answer.question}</p>
                    <p class="${answer.isCorrect ? 'summary-correct' : 'summary-incorrect'}">
                        Your answer: ${answer.selected} ${answer.isCorrect ? '✔' : `✘ (Correct: ${answer.correct})`}
                    </p>
                </div>
            `).join('')}
        </div>
    `;
    utils.$('#btnStartQuiz').disabled = false;
    utils.$('#quizAge').disabled = false;
}

export function resetQuiz() {
    utils.$('#quizArea').innerHTML = '';
    utils.$('#btnStartQuiz').disabled = false;
    utils.$('#quizAge').disabled = false;
    setQuizState({ questions: [], score: 0, currentQuestionIndex: 0, userAnswers: [] });
}
