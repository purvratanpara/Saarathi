// ================= AUTHENTICATION SYSTEM =================
function getUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function signupUser(name, email, password, confirm, role, expertise = "") {
    if (!name || !email || !password) {
        showNotification("Please fill in all required fields!", "error");
        return false;
    }
    
    if (password.length < 4) {
        showNotification("Password must be at least 4 characters!", "error");
        return false;
    }
    
    if (password !== confirm) {
        showNotification("Passwords do not match!", "error");
        return false;
    }
    
    const users = getUsers();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
        showNotification("An account with this email already exists!", "error");
        return false;
    }
    
    const newUser = {
        id: Date.now(),
        name: name,
        email: email.toLowerCase(),
        password: password,
        role: role,
        expertise: expertise,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    sessionStorage.setItem("currentUser", JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: role
    }));
    
    showNotification("Account created successfully! Redirecting...", "success");
    
    setTimeout(() => {
        window.location.href = role + ".html";
    }, 1000);
    
    return true;
}

function loginUser(email, password, expectedRole) {
    if (!email || !password) {
        showNotification("Please enter email and password!", "error");
        return false;
    }
    
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (!user) {
        showNotification("Invalid email or password!", "error");
        return false;
    }
    
    if (user.role !== expectedRole) {
        showNotification(`This account is registered as a ${user.role}. Please use the ${user.role} login page.`, "error");
        return false;
    }
    
    sessionStorage.setItem("currentUser", JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    }));
    
    showNotification("Login successful! Redirecting...", "success");
    
    setTimeout(() => {
        window.location.href = user.role + ".html";
    }, 800);
    
    return true;
}

function logout() {
    sessionStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

function getCurrentUser() {
    const userStr = sessionStorage.getItem("currentUser");
    return userStr ? JSON.parse(userStr) : null;
}

function checkAuth(requiredRole) {
    const user = getCurrentUser();
    if (!user) {
        showNotification("Please login to access this page!", "error");
        setTimeout(() => {
            window.location.href = "login-" + requiredRole + ".html";
        }, 1000);
        return false;
    }
    if (user.role !== requiredRole) {
        showNotification("Access denied! Please login with correct role.", "error");
        setTimeout(() => {
            window.location.href = "login-" + requiredRole + ".html";
        }, 1000);
        return false;
    }
    return true;
}

// ================= NOTIFICATION SYSTEM =================
function showNotification(message, type = "success") {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) notification.remove();
    }, 3000);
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
    .auth-tabs {
        display: flex;
        gap: 0;
        margin-bottom: 1.5rem;
        border-radius: 8px;
        overflow: hidden;
        border: 2px solid #6366f1;
    }
    .auth-tab {
        flex: 1;
        padding: 0.75rem 1rem;
        border: none;
        background: transparent;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s;
        color: #6366f1;
    }
    .auth-tab.active {
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        color: white;
    }
    .auth-tab:hover:not(.active) {
        background: rgba(99, 102, 241, 0.1);
    }
    .file-preview-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 2rem;
    }
    .file-preview-content {
        background: white;
        border-radius: 12px;
        max-width: 90%;
        max-height: 90%;
        overflow: auto;
        position: relative;
    }
    .file-preview-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid #e5e7eb;
        position: sticky;
        top: 0;
        background: white;
    }
    .file-preview-body {
        padding: 1.5rem;
        min-width: 300px;
        min-height: 200px;
    }
    .file-preview-body img {
        max-width: 100%;
        height: auto;
    }
    .file-preview-body iframe {
        width: 100%;
        min-height: 500px;
        border: none;
    }
    .close-preview {
        background: #ef4444;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
    }
    .view-file-btn {
        background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.875rem;
        margin-right: 0.5rem;
    }
    .view-file-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
    }
    .download-file-btn {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.875rem;
    }
    .user-welcome {
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-size: 0.875rem;
        display: inline-block;
        margin-bottom: 1rem;
    }
`;
document.head.appendChild(notificationStyles);

// ================= COMPETITION MANAGEMENT =================
function createCompetition() {
    const user = getCurrentUser();
    if (!user || user.role !== 'school') {
        showNotification("Please login as a school to create competitions!", "error");
        return;
    }
    
    const nameInput = document.getElementById("competitionName");
    const descInput = document.getElementById("competitionDesc");
    const deadlineInput = document.getElementById("competitionDeadline");
    
    const name = nameInput.value.trim();
    const description = descInput ? descInput.value.trim() : "";
    const deadline = deadlineInput ? deadlineInput.value : "";
    
    if (!name) {
        showNotification("Please enter a competition name!", "error");
        return;
    }
    
    if (!deadline) {
        showNotification("Please set a deadline!", "error");
        return;
    }

    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    
    const duplicate = competitions.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
        showNotification("A competition with this name already exists!", "error");
        return;
    }
    
    const newCompetition = {
        id: Date.now(),
        name,
        description,
        deadline,
        createdBy: user.email,
        schoolName: user.name,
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

    const user = getCurrentUser();
    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    const myCompetitions = user ? competitions.filter(c => c.createdBy === user.email) : competitions;
    
    if (myCompetitions.length === 0) {
        list.innerHTML = '<p class="empty-message">No competitions yet. Create your first one above!</p>';
        return;
    }

    list.innerHTML = "";
    myCompetitions.forEach(c => {
        const submissionCount = submissions.filter(s => s.competitionId === c.id || s.competition === c.name).length;
        const deadlineDate = new Date(c.deadline);
        const isExpired = deadlineDate < new Date();
        
        list.innerHTML += `
            <li class="competition-item">
                <div class="competition-info">
                    <span class="competition-name">${c.name}</span>
                    <span class="competition-meta">Deadline: ${formatDate(c.deadline)} ${isExpired ? '(Expired)' : ''}</span>
                    ${c.description ? `<span class="competition-desc">${c.description}</span>` : ''}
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
    const user = getCurrentUser();
    if (!user) return;
    
    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    const myCompetitions = competitions.filter(c => c.createdBy === user.email);
    const myCompetitionIds = myCompetitions.map(c => c.id);
    const myCompetitionNames = myCompetitions.map(c => c.name);
    
    const mySubmissions = submissions.filter(s => 
        myCompetitionIds.includes(s.competitionId) || myCompetitionNames.includes(s.competition)
    );
    
    const activeCount = myCompetitions.filter(c => new Date(c.deadline) >= new Date()).length;
    
    const statElements = {
        'totalCompetitions': myCompetitions.length,
        'totalSubmissions': mySubmissions.length,
        'activeCompetitions': activeCount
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
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    const activeCompetitions = competitions.filter(c => {
        const deadline = new Date(c.deadline);
        deadline.setHours(23, 59, 59, 999);
        return deadline >= now;
    });
    
    if (activeCompetitions.length === 0) {
        select.innerHTML = "<option value=''>No active competitions available</option>";
        return;
    }
    
    activeCompetitions.forEach(c => {
        select.innerHTML += `<option value="${c.id}" data-name="${c.name}">${c.name} (Due: ${formatDate(c.deadline)})</option>`;
    });
    
    loadMySubmissions();
    updateStudentStats();
}

function submitProject() {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') {
        showNotification("Please login as a student to submit projects!", "error");
        return;
    }
    
    const nameInput = document.getElementById("studentName");
    const compSelect = document.getElementById("competitionSelect");
    const titleInput = document.getElementById("projectTitle");
    const descInput = document.getElementById("projectDesc");
    const fileInput = document.getElementById("projectFile");
    
    const name = nameInput.value.trim() || user.name;
    const compId = compSelect.value;
    const compName = compSelect.options[compSelect.selectedIndex]?.dataset?.name || compSelect.options[compSelect.selectedIndex]?.text?.split(' (Due:')[0] || "";
    const title = titleInput.value.trim();
    const description = descInput ? descInput.value.trim() : "";
    const file = fileInput.files[0];

    if (!compId) {
        showNotification("Please select a competition!", "error");
        return;
    }
    
    if (!title) {
        showNotification("Please enter a project title!", "error");
        return;
    }

    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    
    const existing = submissions.find(s => s.submittedBy === user.email && (s.competitionId == compId || s.competition === compName));
    if (existing) {
        showNotification("You have already submitted to this competition!", "error");
        return;
    }

    const newSubmission = {
        id: Date.now(),
        student: name,
        submittedBy: user.email,
        competitionId: parseInt(compId),
        competition: compName,
        title: title,
        description: description,
        fileName: file ? file.name : "No file attached",
        fileType: file ? file.type : "",
        fileData: null,
        submittedAt: new Date().toISOString()
    };

    if (file) {
        const reader = new FileReader();
        reader.onload = function() {
            newSubmission.fileData = reader.result;
            saveSubmission(newSubmission);
        };
        reader.onerror = function() {
            showNotification("Error reading file. Please try again.", "error");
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
    
    document.getElementById("studentName").value = "";
    document.getElementById("projectTitle").value = "";
    if (document.getElementById("projectDesc")) document.getElementById("projectDesc").value = "";
    document.getElementById("projectFile").value = "";
    document.getElementById("competitionSelect").value = "";
    
    showNotification("Project submitted successfully!");
    loadMySubmissions();
    updateStudentStats();
}

function loadMySubmissions() {
    const container = document.getElementById("mySubmissions");
    if (!container) return;
    
    const user = getCurrentUser();
    if (!user) return;
    
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    const feedback = JSON.parse(localStorage.getItem("feedback") || "{}");
    
    const mySubmissions = submissions.filter(s => s.submittedBy === user.email);
    
    if (mySubmissions.length === 0) {
        container.innerHTML = '<h3>My Submissions</h3><p class="empty-message">No submissions yet. Submit your first project above!</p>';
        return;
    }
    
    container.innerHTML = "<h3>My Submissions</h3>";
    mySubmissions.forEach(s => {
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
                ${s.fileName !== "No file attached" ? `<p><strong>File:</strong> ${s.fileName}</p>` : ''}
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
    const user = getCurrentUser();
    if (!user) return;
    
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    
    const mySubmissions = submissions.filter(s => s.submittedBy === user.email);
    const reviewed = mySubmissions.filter(s => scores[s.id] !== undefined);
    const totalScore = reviewed.reduce((sum, s) => sum + (scores[s.id] || 0), 0);
    const avgScore = reviewed.length > 0 ? Math.round(totalScore / reviewed.length) : 0;
    
    const statElements = {
        'totalSubmissions': mySubmissions.length,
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
    
    container.innerHTML += `
        <div class="review-section">
            <h3>Pending Reviews (${pending.length})</h3>
            ${pending.length === 0 ? '<p class="empty-message">All submissions have been reviewed! Great job!</p>' : ''}
        </div>
    `;
    
    pending.forEach(s => {
        const hasFile = s.fileData && s.fileName !== "No file attached";
        container.innerHTML += `
            <div class="submission-card pending">
                <div class="submission-header">
                    <strong>${s.title}</strong>
                    <span class="status-badge status-pending">Pending</span>
                </div>
                <p><strong>Student:</strong> ${s.student}</p>
                <p><strong>Competition:</strong> ${s.competition}</p>
                <p><strong>Submitted:</strong> ${formatDate(s.submittedAt)}</p>
                ${s.description ? `<p><strong>Description:</strong> ${s.description}</p>` : ''}
                ${hasFile ? `
                    <div class="file-actions">
                        <p><strong>File:</strong> ${s.fileName}</p>
                        <button class="view-file-btn" onclick="viewFile(${s.id})">View File</button>
                        <button class="download-file-btn" onclick="downloadFile(${s.id})">Download</button>
                    </div>
                ` : `<p><strong>File:</strong> No file attached</p>`}
                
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
    
    if (reviewed.length > 0) {
        container.innerHTML += `
            <div class="review-section">
                <h3>Completed Reviews (${reviewed.length})</h3>
            </div>
        `;
        
        reviewed.forEach(s => {
            const hasFile = s.fileData && s.fileName !== "No file attached";
            container.innerHTML += `
                <div class="submission-card reviewed">
                    <div class="submission-header">
                        <strong>${s.title}</strong>
                        <span class="status-badge status-reviewed">Reviewed</span>
                    </div>
                    <p><strong>Student:</strong> ${s.student}</p>
                    <p><strong>Competition:</strong> ${s.competition}</p>
                    ${hasFile ? `
                        <div class="file-actions">
                            <button class="view-file-btn" onclick="viewFile(${s.id})">View File</button>
                            <button class="download-file-btn" onclick="downloadFile(${s.id})">Download</button>
                        </div>
                    ` : ''}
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

function viewFile(submissionId) {
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const submission = submissions.find(s => s.id === submissionId);
    
    if (!submission || !submission.fileData) {
        showNotification("File not found!", "error");
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'file-preview-modal';
    modal.onclick = function(e) {
        if (e.target === modal) modal.remove();
    };
    
    let previewContent = '';
    const fileType = submission.fileType || '';
    const fileName = submission.fileName || 'file';
    
    if (fileType.startsWith('image/')) {
        previewContent = `<img src="${submission.fileData}" alt="${fileName}">`;
    } else if (fileType === 'application/pdf') {
        previewContent = `<iframe src="${submission.fileData}"></iframe>`;
    } else if (fileType.startsWith('text/') || fileName.endsWith('.txt') || fileName.endsWith('.md')) {
        const base64Content = submission.fileData.split(',')[1];
        const textContent = atob(base64Content);
        previewContent = `<pre style="white-space: pre-wrap; word-wrap: break-word; max-width: 600px;">${escapeHtml(textContent)}</pre>`;
    } else {
        previewContent = `
            <div style="text-align: center; padding: 2rem;">
                <p style="font-size: 3rem; margin-bottom: 1rem;">&#128196;</p>
                <p><strong>${fileName}</strong></p>
                <p style="color: #6b7280; margin: 1rem 0;">This file type cannot be previewed directly.</p>
                <button class="download-file-btn" onclick="downloadFile(${submissionId}); this.closest('.file-preview-modal').remove();">
                    Download File
                </button>
            </div>
        `;
    }
    
    modal.innerHTML = `
        <div class="file-preview-content">
            <div class="file-preview-header">
                <h3>${fileName}</h3>
                <button class="close-preview" onclick="this.closest('.file-preview-modal').remove()">Close</button>
            </div>
            <div class="file-preview-body">
                ${previewContent}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function downloadFile(submissionId) {
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const submission = submissions.find(s => s.id === submissionId);
    
    if (!submission || !submission.fileData) {
        showNotification("File not found!", "error");
        return;
    }
    
    const link = document.createElement('a');
    link.href = submission.fileData;
    link.download = submission.fileName || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification("File download started!");
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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
        'pendingReviews': Math.max(0, pending),
        'completedReviews': reviewed,
        'totalSubmissions': submissions.length
    };
    
    Object.keys(statElements).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = statElements[id];
    });
}

// ================= LEADERBOARD (REAL-TIME) =================
let leaderboardInterval = null;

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
            score: scores[s.id] || 0,
            submittedAt: s.submittedAt
        }))
        .sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));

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
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function startLeaderboardRefresh() {
    loadLeaderboard();
    leaderboardInterval = setInterval(loadLeaderboard, 5000);
}

function stopLeaderboardRefresh() {
    if (leaderboardInterval) {
        clearInterval(leaderboardInterval);
        leaderboardInterval = null;
    }
}

function getMedalHTML(rank) {
    if (rank === 1) return '<span class="medal medal-gold">&#127941;</span>';
    if (rank === 2) return '<span class="medal medal-silver">&#129352;</span>';
    if (rank === 3) return '<span class="medal medal-bronze">&#129353;</span>';
    return '';
}

// ================= WINNER =================
function loadWinner() {
    const container = document.getElementById("winnerBox");
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");

    const scoredSubmissions = submissions
        .filter(s => scores[s.id] !== undefined)
        .map(s => ({ ...s, score: scores[s.id] }))
        .sort((a, b) => b.score - a.score);

    if (scoredSubmissions.length === 0) {
        container.innerHTML = '<p class="empty-message">No winner yet. Waiting for judge reviews!</p>';
        return;
    }

    const winner = scoredSubmissions[0];
    
    container.innerHTML = `
        <div class="winner-card">
            <div class="winner-trophy">&#127942;</div>
            <h3 class="winner-title">Congratulations!</h3>
            <div class="winner-name">${winner.student}</div>
            <div class="winner-project">"${winner.title}"</div>
            <div class="winner-score">Score: ${winner.score}/100</div>
            <div class="winner-competition">Competition: ${winner.competition}</div>
        </div>
        
        ${scoredSubmissions.length > 1 ? `
            <div class="runners-up">
                <h4>Runners Up</h4>
                ${scoredSubmissions.slice(1, 4).map((s, i) => `
                    <div class="runner-up-card">
                        <span class="runner-rank">#${i + 2}</span>
                        <span class="runner-name">${s.student}</span>
                        <span class="runner-score">${s.score}/100</span>
                    </div>
                `).join('')}
            </div>
        ` : ''}
    `;
}

// ================= UTILITY FUNCTIONS =================
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// ================= DISPLAY USER INFO =================
function displayUserInfo() {
    const user = getCurrentUser();
    if (!user) return;
    
    const header = document.querySelector('.dashboard-header');
    if (header) {
        const welcomeEl = document.createElement('div');
        welcomeEl.className = 'user-welcome';
        welcomeEl.textContent = `Welcome, ${user.name}!`;
        header.insertBefore(welcomeEl, header.firstChild);
    }
}

// ================= ADMIN DASHBOARD =================
function loadAdminStats() {
    const users = getUsers();
    const competitions = JSON.parse(localStorage.getItem("competitions") || "[]");
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const scores = JSON.parse(localStorage.getItem("scores") || "{}");
    
    return {
        totalUsers: users.length,
        students: users.filter(u => u.role === 'student').length,
        schools: users.filter(u => u.role === 'school').length,
        judges: users.filter(u => u.role === 'judge').length,
        totalCompetitions: competitions.length,
        activeCompetitions: competitions.filter(c => new Date(c.deadline) >= new Date()).length,
        totalSubmissions: submissions.length,
        reviewedSubmissions: Object.keys(scores).length,
        pendingReviews: submissions.length - Object.keys(scores).length
    };
}

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    displayUserInfo();
});
