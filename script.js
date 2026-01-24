// ================= LOGIN =================
function loginSchool() {
    if (email.value === "school@demo.com" && password.value === "1234")
        location.href = "school.html";
    else alert("Invalid School Login");
}

function loginStudent() {
    if (email.value === "student@demo.com" && password.value === "1234")
        location.href = "student.html";
    else alert("Invalid Student Login");
}

function loginJudge() {
    if (email.value === "judge@demo.com" && password.value === "1234")
        location.href = "judge.html";
    else alert("Invalid Judge Login");
}

// ================= COMPETITION =================
function createCompetition() {
    let name = competitionName.value.trim();
    if (!name) return alert("Enter competition name");

    let competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    competitions.push({ id: Date.now(), name });
    localStorage.setItem("competitions", JSON.stringify(competitions));

    competitionName.value = "";
    loadCompetitions();
}

function loadCompetitions() {
    let list = document.getElementById("competitionList");
    if (!list) return;

    list.innerHTML = "";
    let competitions = JSON.parse(localStorage.getItem("competitions") || "[]");

    competitions.forEach(c => {
        list.innerHTML += `<li>${c.name}</li>`;
    });
}

// ================= STUDENT SUBMIT =================
function loadCompetitionsForStudent() {
    let select = document.getElementById("competitionSelect");
    select.innerHTML = "<option value=''>Select Competition</option>";

    let competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    competitions.forEach(c => {
        select.innerHTML += `<option value="${c.name}">${c.name}</option>`;
    });
}

function submitProject() {
    let name = studentName.value.trim();
    let comp = competitionSelect.value;
    let title = projectTitle.value.trim();
    let file = projectFile.files[0];

    if (!name || !comp || !title || !file) {
        alert("Fill all fields and select file");
        return;
    }

    let reader = new FileReader();
    reader.onload = function () {
        let submissions = JSON.parse(localStorage.getItem("submissions") || "[]");

        submissions.push({
            id: Date.now(),
            student: name,
            competition: comp,
            title: title,
            fileName: file.name,
            fileData: reader.result   // BASE64 DATA
        });

        localStorage.setItem("submissions", JSON.stringify(submissions));
        alert("Project Submitted Successfully");
    };

    reader.readAsDataURL(file);
}

// ================= JUDGE =================
function loadSubmissionsForJudge() {
    let box = document.getElementById("submissionList");
    box.innerHTML = "";

    let submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    let scores = JSON.parse(localStorage.getItem("scores") || "{}");

    submissions.forEach(s => {
        let score = scores[s.id] || "";

        box.innerHTML += `
        <div style="border:1px solid #ccc;padding:10px;margin:10px">
            <b>Student:</b> ${s.student}<br>
            <b>Competition:</b> ${s.competition}<br>
            <b>Project:</b> ${s.title}<br>
            <b>File:</b> ${s.fileName}<br>
            <a href="${s.fileName}" target="_blank">View Project</a><br><br>
            <input type="number" id="score_${s.id}" value="${score}" placeholder="Score (0-100)">
            <button onclick="saveScore(${s.id})">Save Score</button>
        </div>`;
    });
}

function saveScore(id) {
    let value = document.getElementById("score_" + id).value;
    if (value === "") return alert("Enter score");

    let scores = JSON.parse(localStorage.getItem("scores") || "{}");
    scores[id] = Number(value);

    localStorage.setItem("scores", JSON.stringify(scores));
    alert("Score Saved");
}

// ================= LEADERBOARD =================
function loadLeaderboard() {
    let list = document.getElementById("leaderboardList");
    list.innerHTML = "";

    let submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    let scores = JSON.parse(localStorage.getItem("scores") || "{}");

    let result = submissions.map(s => ({
        title: s.title,
        score: scores[s.id] || 0
    }));

    result.sort((a, b) => b.score - a.score);

    result.forEach(r => {
        list.innerHTML += `<li>${r.title} — ${r.score}</li>`;
    });
}

// ================= WINNER =================
function loadWinner() {
    let box = document.getElementById("winnerBox");

    let submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    let scores = JSON.parse(localStorage.getItem("scores") || "{}");

    let winner = null;

    submissions.forEach(s => {
        let sc = scores[s.id] || 0;
        if (!winner || sc > winner.score) {
            winner = { title: s.title, score: sc };
        }
    });

    box.innerHTML = winner
        ? `<h3>${winner.title}</h3><p>Score: ${winner.score}</p>`
        : "No winner yet";
}