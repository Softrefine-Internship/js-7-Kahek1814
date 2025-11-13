let currentQuestionIndex = 0;
let quizQuestions = [];
let score = 0;
let secondsElapsed = 0;
let timerInterval;
let answered = false;

function startTimer() {
    secondsElapsed = 0;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        secondsElapsed++;
        document.querySelector(".time").innerText = formatTime(secondsElapsed);
    }, 1000);
}

function formatTime(totalSeconds) {
    const min = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const sec = String(totalSeconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
}

let categoryURL = "https://opentdb.com/api_category.php";
let catagoryoptionBox = document.querySelector(".Catagory");

fetch(categoryURL)
    .then((res) => res.json())
    .then((data) => {
        let outputString = "";
        data.trivia_categories.forEach((cat) => {
            outputString += `<option value="${cat.id}">${cat.name}</option>`;
        });
        catagoryoptionBox.innerHTML += outputString;
    })
    .catch((err) => console.error("Error fetching:", err));

document.querySelector(".form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    if (data.amount > 50) {
        let err = document.querySelector(".ErrroForAmount");
        err.innerHTML = "Amount Must Be Below 50.";
        err.style.display = "block";
        return;
    }
    if (data.amount === "") {
        let err = document.querySelector(".ErrroForAmount");
        err.innerHTML = "You Must Enter Value greater than 0.";
        err.style.display = "block";
        return;
    }

    let prepURL = `https://opentdb.com/api.php?amount=${data.amount}&category=${data.category}&difficulty=${data.difficulty}&type=${data.type}`;

    fetch(prepURL)
        .then((res) => res.json())
        .then(async (data) => {
            quizQuestions = data.results;
            if (quizQuestions.length === 0) {
                alert("No questions found for this selection!");
                return;
            }

            score = 0;
            currentQuestionIndex = 0;
            document.querySelector(".score").innerText = score;
            document.querySelector(".HomeScreen").style.display = "none";
            document.querySelector(".QuestionScreen").style.display = "block";
            document.querySelector(".ResultScreen").style.display = "none";

            await enterFullScreen();
            startTimer();
            renderQuestion();
        })
        .catch((err) => console.error(err));
});

function renderQuestion() {
    answered = false;
    const questionObj = quizQuestions[currentQuestionIndex];
    const totalQ = quizQuestions.length;

    document.querySelector(".CurrentQuestion").innerText = currentQuestionIndex + 1;
    document.querySelector(".TotalQuestion").innerText = totalQ;
    document.querySelector(".question").innerHTML = questionObj.question;

    let answers = [...questionObj.incorrect_answers];
    answers.push(questionObj.correct_answer);
    shuffleArray(answers);

    const quizForm = document.querySelector(".quiz-form");
    quizForm.innerHTML = "";

    answers.forEach((ans, i) => {
        const option = document.createElement("div");
        option.classList.add("option");
        option.innerHTML = `
          <input type="radio" name="answer" id="opt${i}" value="${ans}">
          <label for="opt${i}">${ans}</label>
        `;
        quizForm.appendChild(option);
    });

    const submitBtn = document.querySelector(".submit");
    submitBtn.innerText = currentQuestionIndex === totalQ - 1 ? "FINISH" : "SKIP";
    submitBtn.classList.remove("green");
    submitBtn.classList.remove("yellow");

    const radios = document.querySelectorAll('input[name="answer"]');
    radios.forEach(radio => {
        radio.addEventListener("change", () => {
            if (!answered) {
                submitBtn.innerText = "SUBMIT";
                submitBtn.classList.remove("green");
                submitBtn.classList.add("yellow");
            }
        });
    });
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

document.querySelector(".submit").addEventListener("click", () => {
    const selected = document.querySelector('input[name="answer"]:checked');
    const btn = document.querySelector(".submit");

    if (!answered && selected && (btn.innerText === "SUBMIT")) {
        answered = true;
        const selectedVal = selected.value;
        const correctVal = quizQuestions[currentQuestionIndex].correct_answer;

        const allOptions = document.querySelectorAll(".option");
        allOptions.forEach((opt) => {
            const input = opt.querySelector("input");
            if (input.value === correctVal) opt.classList.add("correct");
            else if (input.value === selectedVal) opt.classList.add("wrong");
            input.disabled = true;
        });

        if (selectedVal === correctVal) score++;
        document.querySelector(".score").innerText = score;

        btn.innerText = currentQuestionIndex === quizQuestions.length - 1 ? "FINISH" : "NEXT";
        btn.classList.remove("yellow");
        if (btn.innerText === "FINISH") btn.classList.add("green");
        return;
    }

    if (btn.innerText === "SKIP" || (answered && (btn.innerText === "NEXT" || btn.innerText === "FINISH"))) {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) {
            renderQuestion();
        } else {
            endQuiz();
        }
    }
});

function endQuiz() {
    clearInterval(timerInterval);
    const totalTime = formatTime(secondsElapsed);
    const avgSeconds = (secondsElapsed / quizQuestions.length).toFixed(1);
    const avgTimeFormatted = formatTime(Math.round(avgSeconds));

    document.querySelector(".QuestionScreen").style.display = "none";
    document.querySelector(".ResultScreen").style.display = "block";

    document.querySelector(".totalQ").innerText = quizQuestions.length;
    document.querySelector(".correctQ").innerText = score;
    document.querySelector(".totalTime").innerText = totalTime;
    document.querySelector(".avgTime").innerText = avgTimeFormatted;

    exitFullScreen();
}

document.querySelector(".quit").addEventListener("click", () => {
    if (confirm("Are you sure you want to quit?")) {
        clearInterval(timerInterval);
        document.querySelector(".QuestionScreen").style.display = "none";
        document.querySelector(".HomeScreen").style.display = "block";
        exitFullScreen();
    }
});

document.querySelector(".play-again").addEventListener("click", () => {
    document.querySelector(".ResultScreen").style.display = "none";
    document.querySelector(".HomeScreen").style.display = "block";
    exitFullScreen();
});

async function enterFullScreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) await el.requestFullscreen();
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) await el.msRequestFullscreen();
}

function exitFullScreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
    else if (document.msFullscreenElement) document.msExitFullscreen();
}
