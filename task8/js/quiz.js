import { quizQuestions } from "./quizData.js";

let currentQuestion = 0;
let score = 0;
let selectedAnswers = [];
let student = { name: "", roll: "" };
let timerId = null;
let secondsLeft = 90;

const $ = id => document.getElementById(id);

const stopTimer = () => {
  if (timerId !== null) clearInterval(timerId);
  timerId = null;
};

const showQuestion = () => {
  // Destructuring obtains the current question and options.
  const { question, options } = quizQuestions[currentQuestion];
  $("questionProgress").textContent = `Question ${currentQuestion + 1} of ${quizQuestions.length}`;
  $("questionText").textContent = question;
  $("progressBar").style.width = `${(currentQuestion / quizQuestions.length) * 100}%`;

  const container = $("answerOptions");
  container.replaceChildren();

  // map() builds one radio option for each answer.
  options.map(option => {
    const label = document.createElement("label");
    label.className = "answer-option";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "quizAnswer";
    radio.value = option;
    const text = document.createElement("span");
    text.textContent = option;
    label.append(radio, text);
    return label;
  }).forEach(option => container.append(option));

  $("nextButton").textContent =
    currentQuestion === quizQuestions.length - 1 ? "Submit Quiz" : "Next Question";
};

const finishQuiz = () => {
  stopTimer();
  $("quizArea").hidden = true;
  $("quizStartForm").hidden = true;

  // filter() finds correct answers; reduce() calculates the score.
  const correctAnswers = selectedAnswers.filter(({ selected, answer }) => selected === answer);
  score = correctAnswers.reduce(total => total + 1, 0);
  const percentage = (score / quizQuestions.length) * 100;

  const result = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = `Well done, ${student.name}!`;
  const scoreText = document.createElement("p");
  scoreText.className = "result-score";
  scoreText.textContent = `${score} / ${quizQuestions.length} (${percentage.toFixed(1)}%)`;
  const identity = document.createElement("p");
  identity.textContent = `Roll number: ${student.roll}`;
  const feedback = document.createElement("p");
  feedback.textContent = percentage >= 60 ? "Good job! Keep practising." : "Keep learning and try again!";
  result.append(heading, scoreText, identity, feedback);

  const reviewHeading = document.createElement("h3");
  reviewHeading.textContent = "Answer Review";
  result.append(reviewHeading);

  selectedAnswers.forEach(({ question, selected, answer }) => {
    const row = document.createElement("div");
    row.className = "review-item";
    const q = document.createElement("strong");
    q.textContent = question;
    const response = document.createElement("p");
    response.textContent = `Your answer: ${selected || "Not answered"} · Correct answer: ${answer}`;
    response.className = selected === answer ? "correct" : "incorrect";
    row.append(q, response);
    result.append(row);
  });

  const restart = document.createElement("button");
  restart.type = "button";
  restart.textContent = "Restart Quiz";
  restart.addEventListener("click", resetQuiz);
  result.append(restart);
  $("quizResult").replaceChildren(result);
  $("progressBar").style.width = "100%";
};

const resetQuiz = () => {
  stopTimer();
  currentQuestion = 0;
  score = 0;
  selectedAnswers = [];
  student = { name: "", roll: "" };
  secondsLeft = 90;
  $("quizStartForm").reset();
  $("quizStartForm").hidden = false;
  $("quizArea").hidden = true;
  $("quizResult").replaceChildren();
  $("timer").textContent = "Time: 90s";
  $("progressBar").style.width = "0%";
};

const startTimer = () => {
  stopTimer();
  secondsLeft = 90;
  $("timer").textContent = `Time: ${secondsLeft}s`;
  timerId = setInterval(() => {
    secondsLeft -= 1;
    $("timer").textContent = `Time: ${secondsLeft}s`;
    if (secondsLeft <= 0) finishQuiz();
  }, 1000);
};

export const initQuiz = () => {
  $("quizStartForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("quizName").value.trim();
    const roll = $("quizRoll").value.trim();
    if (!name || !roll) return;
    student = { name, roll };
    currentQuestion = 0;
    score = 0;
    selectedAnswers = [];
    $("quizStartForm").hidden = true;
    $("quizArea").hidden = false;
    $("quizResult").replaceChildren();
    showQuestion();
    startTimer();
  });

  $("nextButton").addEventListener("click", () => {
    const chosen = document.querySelector('input[name="quizAnswer"]:checked');
    if (!chosen) {
      alert("Please select an answer before continuing.");
      return;
    }
    const { question, answer } = quizQuestions[currentQuestion];
    selectedAnswers = [...selectedAnswers, { question, selected: chosen.value, answer }];
    currentQuestion += 1;
    if (currentQuestion === quizQuestions.length) finishQuiz();
    else showQuestion();
  });
};