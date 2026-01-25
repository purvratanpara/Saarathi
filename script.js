// ================= SITE STATS (Simulated) =================
function updateSiteStats() {
    // Get actual data from localStorage
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    
    // Calculate stats
    const stats = {
        activeStudents: getUniqueStudents(submissions),
        totalSchools: Math.max(competitions.length, 1) * 3, // Simulated multiplier
        totalCompetitions: competitions.length,
        totalSubmissions: submissions.length,
        reviewedSubmissions: Object.keys(scores).length,
        pendingReviews: submissions.length - Object.keys(scores).length
    };
    
    return stats;
}

function getUniqueStudents(submissions) {
    const students = new Set(submissions.map(s => s.student));
    return students.size || 0;
}

// ================= LOGIN FUNCTIONS =================
function loginSchool() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    
    if (email === "school@gmail.com" && password === "1234") {
        sessionStorage.setItem("currentUser", JSON.stringify({ type: "school", email }));
        location.href = "school.html";
    } else {
        showNotification("Invalid credentials! Use school@demo.com / 1234", "error");
    }
}

function loginStudent() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    
    if (email === "student@gmail.com" && password === "1234") {
        sessionStorage.setItem("currentUser", JSON.stringify({ type: "student", email }));
        location.href = "student.html";
    } else {
        showNotification("Invalid credentials! Use student@demo.com / 1234", "error");
    }
}

function loginJudge() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    
    if (email === "judge@gmail.com" && password === "1234") {
        sessionStorage.setItem("currentUser", JSON.stringify({ type: "judge", email }));
        location.href = "judge.html";
    } else {
        showNotification("Invalid credentials! Use judge@demo.com / 1234", "error");
    }
}

function logout() {
    sessionStorage.removeItem("currentUser");
    location.href = "index.html";
}

// ================= NOTIFICATION SYSTEM =================
function showNotification(message, type = "success") {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => notification.remove(), 3000);
}

// Add notification styles
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 1rem;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    }
    .notification-success {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
    }
    .notification-error {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        color: white;
    }
    .notification button {
        background: none;
        border: none;
        color: white;
        font-size: 1.25rem;
        cursor: pointer;
        padding: 0;
        width: auto;
    }
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(notificationStyles);

// ================= COMPETITION MANAGEMENT =================
function createCompetition() {
    const nameInput = document.getElementById("competitionName");
    const descInput = document.getElementById("competitionDesc");
    const deadlineInput = document.getElementById("competitionDeadline");
    
    const name = nameInput.value.trim();
    const description = descInput ? descInput.value.trim() : "";
    const deadline = deadlineInput ? deadlineInput.value : new Date().toISOString().split('T')[0];
    
    if (!name) {
        showNotification("Please enter a competition name!", "error");
        return;
    }

    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const newCompetition = {
        id: Date.now(),
        name,
        description,
        deadline,
        createdAt: new Date().toISOString(),
        status: "active"
    };
    
    competitions.push(newCompetition);
    localStorage.setItem("competitions", JSON.stringify(competitions));

    nameInput.value = "";
    if (descInput) descInput.value = "";
    if (deadlineInput) deadlineInput.value = "";
    
    showNotification("Competition created successfully!");
    loadCompetitions();
    updateSchoolStats();
}

function loadCompetitions() {
    const list = document.getElementById("competitionList");
    if (!list) return;

    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    if (competitions.length === 0) {
        list.innerHTML = '<p class="empty-message">No competitions yet. Create your first one above!</p>';
        return;
    }

    list.innerHTML = "";
    competitions.forEach(c => {
        const submissionCount = submissions.filter(s => s.competition === c.name).length;
        const deadlineDate = new Date(c.deadline);
        const isExpired = deadlineDate < new Date();
        
        list.innerHTML += `
            <li class="competition-item">
                <div class="competition-info">
                    <span class="competition-name">${c.name}</span>
                    <span class="competition-meta">Deadline: ${formatDate(c.deadline)} ${isExpired ? '(Expired)' : ''}</span>
                </div>
                <div class="competition-stats">
                    <span>${submissionCount} submission${submissionCount !== 1 ? 's' : ''}</span>
                    <span class="status-badge ${isExpired ? 'status-reviewed' : 'status-pending'}">${isExpired ? 'Closed' : 'Active'}</span>
                </div>
            </li>
        `;
    });
}

function updateSchoolStats() {
    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    // Calculate stats for this school's competitions
    const myCompetitionNames = competitions.map(c => c.name);
    const mySubmissions = submissions.filter(s => myCompetitionNames.includes(s.competition));
    
    const statElements = {
        'totalCompetitions': competitions.length,
        'totalSubmissions': mySubmissions.length,
        'activeCompetitions': competitions.filter(c => new Date(c.deadline) >= new Date()).length
    };
    
    Object.keys(statElements).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = statElements[id];
    });
}

// ================= STUDENT FUNCTIONS =================
function loadCompetitionsForStudent() {
    const select = document.getElementById("competitionSelect");
    if (!select) return;
    
    select.innerHTML = "<option value=''>-- Select a Competition --</option>";

    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const activeCompetitions = competitions.filter(c => new Date(c.deadline) >= new Date());
    
    if (activeCompetitions.length === 0) {
        select.innerHTML = "<option value=''>No active competitions available</option>";
        return;
    }
    
    activeCompetitions.forEach(c => {
        select.innerHTML += `<option value="${c.name}">${c.name} (Due: ${formatDate(c.deadline)})</option>`;
    });
    
    loadMySubmissions();
    updateStudentStats();
}

function submitProject() {
    const name = document.getElementById("studentName").value.trim();
    const comp = document.getElementById("competitionSelect").value;
    const title = document.getElementById("projectTitle").value.trim();
    const description = document.getElementById("projectDesc") ? document.getElementById("projectDesc").value.trim() : "";
    const fileInput = document.getElementById("projectFile");
    const file = fileInput.files[0];

    if (!name || !comp || !title) {
        showNotification("Please fill in all required fields!", "error");
        return;
    }

    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    // Check for duplicate submission
    const existing = submissions.find(s => s.student === name && s.competition === comp);
    if (existing) {
        showNotification("You have already submitted to this competition!", "error");
        return;
    }

    const newSubmission = {
        id: Date.now(),
        student: name,
        competition: comp,
        title: title,
        description: description,
        fileName: file ? file.name : "No file attached",
        submittedAt: new Date().toISOString()
    };

    // If file is selected, read it
    if (file) {
        const reader = new FileReader();
        reader.onload = function() {
            newSubmission.fileData = reader.result;
            saveSubmission(newSubmission);
        };
        reader.readAsDataURL(file);
    } else {
        saveSubmission(newSubmission);
    }
}

function saveSubmission(submission) {
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    submissions.push(submission);
    localStorage.setItem("submissions", JSON.stringify(submissions));
    
    // Clear form
    document.getElementById("studentName").value = "";
    document.getElementById("projectTitle").value = "";
    if (document.getElementById("projectDesc")) document.getElementById("projectDesc").value = "";
    document.getElementById("projectFile").value = "";
    
    showNotification("Project submitted successfully!");
    loadMySubmissions();
    updateStudentStats();
}

function loadMySubmissions() {
    const container = document.getElementById("mySubmissions");
    if (!container) return;
    
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    const feedback = JSON.parse(localStorage.getItem("feedback") || "{}");
    
    if (submissions.length === 0) {
        container.innerHTML = '<p class="empty-message">No submissions yet. Submit your first project above!</p>';
        return;
    }
    
    container.innerHTML = "<h3>My Submissions</h3>";
    submissions.forEach(s => {
        const score = scores[s.id];
        const fb = feedback[s.id];
        const hasReview = score !== undefined;
        
        container.innerHTML += `
            <div class="submission-card">
                <div class="submission-header">
                    <strong>${s.title}</strong>
                    <span class="status-badge ${hasReview ? 'status-reviewed' : 'status-pending'}">
                        ${hasReview ? 'Reviewed' : 'Pending Review'}
                    </span>
                </div>
                <p><strong>Competition:</strong> ${s.competition}</p>
                <p><strong>Submitted:</strong> ${formatDate(s.submittedAt)}</p>
                ${hasReview ? `
                    <div class="score-display">
                        <span class="score-label">Score:</span>
                        <span class="score-value">${score}/100</span>
                    </div>
                    ${fb ? `
                        <div class="feedback-section">
                            <h4>Judge Feedback</h4>
                            <p>${fb}</p>
                        </div>
                    ` : ''}
                ` : ''}
            </div>
        `;
    });
}

function updateStudentStats() {
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    
    const reviewed = submissions.filter(s => scores[s.id] !== undefined);
    const totalScore = reviewed.reduce((sum, s) => sum + (scores[s.id] || 0), 0);
    const avgScore = reviewed.length > 0 ? Math.round(totalScore / reviewed.length) : 0;
    
    const statElements = {
        'totalSubmissions': submissions.length,
        'reviewedSubmissions': reviewed.length,
        'averageScore': avgScore
    };
    
    Object.keys(statElements).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = statElements[id];
    });
}

// ================= JUDGE FUNCTIONS =================
function loadSubmissionsForJudge() {
    const container = document.getElementById("submissionList");
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    const feedback = JSON.parse(localStorage.getItem("feedback") || "{}");
    
    const pending = submissions.filter(s => scores[s.id] === undefined);
    const reviewed = submissions.filter(s => scores[s.id] !== undefined);

    container.innerHTML = "";
    
    // Pending Reviews Section
    container.innerHTML += `
        <div class="review-section">
            <h3>Pending Reviews (${pending.length})</h3>
            ${pending.length === 0 ? '<p class="empty-message">All submissions have been reviewed!</p>' : ''}
        </div>
    `;
    
    pending.forEach(s => {
        container.innerHTML += `
            <div class="submission-card pending">
                <div class="submission-header">
                    <strong>${s.title}</strong>
                    <span class="status-badge status-pending">Pending</span>
                </div>
                <p><strong>Student:</strong> ${s.student}</p>
                <p><strong>Competition:</strong> ${s.competition}</p>
                <p><strong>Submitted:</strong> ${formatDate(s.submittedAt)}</p>
                ${s.fileName !== "No file attached" ? `<p><strong>File:</strong> ${s.fileName}</p>` : ''}
                
                <div class="review-form">
                    <div class="score-input-group">
                        <label for="score_${s.id}">Score (0-100):</label>
                        <input type="number" id="score_${s.id}" min="0" max="100" placeholder="Enter score">
                    </div>
                    <div class="feedback-input-group">
                        <label for="feedback_${s.id}">Feedback:</label>
                        <textarea id="feedback_${s.id}" rows="3" placeholder="Provide constructive feedback..."></textarea>
                    </div>
                    <button onclick="saveReview(${s.id})">Submit Review</button>
                </div>
            </div>
        `;
    });
    
    // Completed Reviews Section
    if (reviewed.length > 0) {
        container.innerHTML += `
            <div class="review-section">
                <h3>Completed Reviews (${reviewed.length})</h3>
            </div>
        `;
        
        reviewed.forEach(s => {
            container.innerHTML += `
                <div class="submission-card reviewed">
                    <div class="submission-header">
                        <strong>${s.title}</strong>
                        <span class="status-badge status-reviewed">Reviewed</span>
                    </div>
                    <p><strong>Student:</strong> ${s.student}</p>
                    <p><strong>Competition:</strong> ${s.competition}</p>
                    <div class="score-display">
                        <span class="score-label">Score Given:</span>
                        <span class="score-value">${scores[s.id]}/100</span>
                    </div>
                    ${feedback[s.id] ? `
                        <div class="feedback-section">
                            <h4>Your Feedback</h4>
                            <p>${feedback[s.id]}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        });
    }
    
    updateJudgeStats();
}

function saveReview(id) {
    const scoreInput = document.getElementById("score_" + id);
    const feedbackInput = document.getElementById("feedback_" + id);
    
    const scoreValue = scoreInput.value;
    const feedbackValue = feedbackInput ? feedbackInput.value.trim() : "";
    
    if (scoreValue === "" || scoreValue < 0 || scoreValue > 100) {
        showNotification("Please enter a valid score between 0 and 100!", "error");
        return;
    }

    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    const feedback = JSON.parse(localStorage.getItem("feedback") || "{}");
    
    scores[id] = Number(scoreValue);
    if (feedbackValue) {
        feedback[id] = feedbackValue;
    }

    localStorage.setItem("scores", JSON.stringify(scores));
    localStorage.setItem("feedback", JSON.stringify(feedback));
    
    showNotification("Review submitted successfully!");
    loadSubmissionsForJudge();
}

function updateJudgeStats() {
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    
    const reviewed = Object.keys(scores).length;
    const pending = submissions.length - reviewed;
    
    const statElements = {
        'pendingReviews': pending,
        'completedReviews': reviewed,
        'totalSubmissions': submissions.length
    };
    
    Object.keys(statElements).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = statElements[id];
    });
}

// ================= LEADERBOARD =================
function loadLeaderboard() {
    const container = document.getElementById("leaderboardList");
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");

    const result = submissions
        .filter(s => scores[s.id] !== undefined)
        .map(s => ({
            id: s.id,
            student: s.student,
            title: s.title,
            competition: s.competition,
            score: scores[s.id] || 0
        }))
        .sort((a, b) => b.score - a.score);

    if (result.length === 0) {
        container.innerHTML = '<p class="empty-message">No scored submissions yet. Check back after judges review projects!</p>';
        return;
    }

    container.innerHTML = `
        <table class="leaderboard-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Project</th>
                    <th>Competition</th>
                    <th>Score</th>
                </tr>
            </thead>
            <tbody>
                ${result.map((r, i) => `
                    <tr class="rank-${i + 1}">
                        <td>
                            ${getMedalHTML(i + 1)}
                            <span>#${i + 1}</span>
                        </td>
                        <td>${r.student}</td>
                        <td>${r.title}</td>
                        <td>${r.competition}</td>
                        <td><strong>${r.score}</strong>/100</td>
                    </tr
