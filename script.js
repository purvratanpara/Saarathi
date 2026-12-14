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
    const safeType = type === 'error' ? 'error' : 'success';
    notification.className = `notification notification-${safeType}`;
    notification.setAttribute('role', safeType === 'error' ? 'alert' : 'status');

    const messageNode = document.createElement('span');
    messageNode.textContent = String(message);
    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Dismiss notification');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', () => notification.remove());

    notification.append(messageNode, closeButton);
    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentElement) notification.remove();
    }, 4000);
}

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
        list.innerHTML = '<li class="empty-message">No competitions yet. Create your first one above.</li>';
        return;
    }

    list.innerHTML = myCompetitions.map(competition => {
        const submissionCount = submissions.filter(submission => submission.competitionId === competition.id || submission.competition === competition.name).length;
        const isExpired = !isCompetitionOpen(competition.deadline);
        return `
            <li class="competition-item">
                <div class="competition-info">
                    <span class="competition-name">${escapeHtml(competition.name)}</span>
                    <span class="competition-meta">Deadline: ${escapeHtml(formatDate(competition.deadline))}${isExpired ? ' · Closed' : ''}</span>
                    ${competition.description ? `<span class="competition-desc">${escapeHtml(competition.description)}</span>` : ''}
                </div>
                <div class="competition-stats">
                    <span>${submissionCount} submission${submissionCount !== 1 ? 's' : ''}</span>
                    <span class="status-badge ${isExpired ? 'status-reviewed' : 'status-pending'}">${isExpired ? 'Closed' : 'Open'}</span>
                </div>
            </li>`;
    }).join('');
}

function loadFeaturedCompetitions() {
    const container = document.getElementById('featuredCompetitions');
    if (!container) return;

    const competitions = JSON.parse(localStorage.getItem('competitions') || '[]')
        .filter(competition => isCompetitionOpen(competition.deadline))
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 3);

    if (competitions.length === 0) {
        container.innerHTML = '<p class="empty-state">No open competitions have been created in this browser yet. Institutions can publish the first one from their portal.</p>';
        return;
    }

    container.innerHTML = competitions.map(competition => `
        <article class="competition-card">
            <span class="competition-tag">Open for submissions</span>
            <h3>${escapeHtml(competition.name)}</h3>
            <p>${escapeHtml(competition.description || 'No challenge description provided.')}</p>
            <div class="competition-meta"><span>By ${escapeHtml(competition.schoolName || 'Institution')}</span><span>Due ${escapeHtml(formatDate(competition.deadline))}</span></div>
            <a class="btn btn-feature" href="login-student.html">Enter student portal</a>
        </article>`).join('');
}

function renderCompetitionDirectory() {
    const container = document.getElementById('competitionDirectory');
    if (!container) return;

    const query = (document.getElementById('competitionSearch')?.value || '').trim().toLowerCase();
    const status = document.getElementById('competitionStatusFilter')?.value || 'all';
    const allCompetitions = JSON.parse(localStorage.getItem('competitions') || '[]');
    const visibleCompetitions = allCompetitions.filter(competition => {
        const isOpen = isCompetitionOpen(competition.deadline);
        const matchesStatus = status === 'all' || (status === 'open' ? isOpen : !isOpen);
        const searchable = `${competition.name} ${competition.description || ''} ${competition.schoolName || ''}`.toLowerCase();
        return matchesStatus && searchable.includes(query);
    }).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    const count = document.getElementById('competitionResultCount');
    if (count) count.textContent = `${visibleCompetitions.length} competition${visibleCompetitions.length === 1 ? '' : 's'} shown`;

    if (visibleCompetitions.length === 0) {
        container.innerHTML = `<p class="empty-state">${allCompetitions.length ? 'No competitions match those filters.' : 'No competitions have been created in this browser yet. Create an institution account to publish one.'}</p>`;
        return;
    }

    container.innerHTML = visibleCompetitions.map(competition => {
        const isOpen = isCompetitionOpen(competition.deadline);
        return `
            <article class="directory-card">
                <span class="status-badge ${isOpen ? 'status-reviewed' : 'status-pending'}">${isOpen ? 'Open' : 'Closed'}</span>
                <h2>${escapeHtml(competition.name)}</h2>
                <div class="competition-meta"><span>${escapeHtml(competition.schoolName || 'Institution')}</span><span>Deadline: ${escapeHtml(formatDate(competition.deadline))}</span></div>
                <p>${escapeHtml(competition.description || 'No challenge description provided.')}</p>
                <details><summary>How to participate</summary><p>Use a student demo account to submit a project before the listed deadline. Entries are saved in this browser only.</p><a class="btn btn-secondary" href="login-student.html">Open student portal <span aria-hidden="true">↗</span></a></details>
            </article>`;
    }).join('');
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
    
    const activeCount = myCompetitions.filter(c => isCompetitionOpen(c.deadline)).length;
    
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
    const select = document.getElementById('competitionSelect');
    if (!select) return;

    select.innerHTML = '<option value="">Choose a competition</option>';
    const competitions = JSON.parse(localStorage.getItem('competitions') || '[]');
    const activeCompetitions = competitions.filter(competition => isCompetitionOpen(competition.deadline));

    if (activeCompetitions.length === 0) {
        select.innerHTML = '<option value="">No open competitions available</option>';
        loadMySubmissions();
        updateStudentStats();
        return;
    }

    activeCompetitions.forEach(competition => {
        const id = Number(competition.id);
        if (!Number.isSafeInteger(id)) return;
        const name = String(competition.name || 'Untitled competition');
        select.insertAdjacentHTML('beforeend', `<option value="${id}" data-name="${escapeHtml(name)}">${escapeHtml(name)} (Due: ${escapeHtml(formatDate(competition.deadline))})</option>`);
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
    const container = document.getElementById('mySubmissions');
    if (!container) return;

    const user = getCurrentUser();
    if (!user) return;

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const scores = JSON.parse(localStorage.getItem('scores') || '{}');
    const feedback = JSON.parse(localStorage.getItem('feedback') || '{}');
    const mySubmissions = submissions.filter(submission => submission.submittedBy === user.email);

    if (mySubmissions.length === 0) {
        container.innerHTML = '<h2>My submissions</h2><p class="empty-message">No submissions yet. Choose an open competition and share your first project.</p>';
        return;
    }

    container.innerHTML = `<h2>My submissions</h2>${mySubmissions.map(submission => {
        const score = scores[submission.id];
        const hasReview = score !== undefined;
        const fileName = String(submission.fileName || 'No file attached');
        const reviewFeedback = feedback[submission.id];
        return `
            <article class="submission-card">
                <div class="submission-header">
                    <strong>${escapeHtml(submission.title)}</strong>
                    <span class="status-badge ${hasReview ? 'status-reviewed' : 'status-pending'}">${hasReview ? 'Reviewed' : 'Pending review'}</span>
                </div>
                <p><strong>Competition:</strong> ${escapeHtml(submission.competition)}</p>
                <p><strong>Submitted:</strong> ${escapeHtml(formatDate(submission.submittedAt))}</p>
                ${fileName !== 'No file attached' ? `<p><strong>File:</strong> ${escapeHtml(fileName)}</p>` : ''}
                ${hasReview ? `<div class="score-display"><span class="score-label">Score:</span><span class="score-value">${escapeHtml(Number(score))}/100</span></div>${reviewFeedback ? `<div class="feedback-section"><h3>Judge feedback</h3><p>${escapeHtml(reviewFeedback)}</p></div>` : ''}` : ''}
            </article>`;
    }).join('')}`;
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
    const container = document.getElementById('submissionList');
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const scores = JSON.parse(localStorage.getItem('scores') || '{}');
    const feedback = JSON.parse(localStorage.getItem('feedback') || '{}');
    const pending = submissions.filter(submission => scores[submission.id] === undefined);
    const reviewed = submissions.filter(submission => scores[submission.id] !== undefined);

    const renderSubmission = (submission, isReviewed) => {
        const id = Number(submission.id);
        if (!Number.isSafeInteger(id)) return '';
        const hasFile = Boolean(submission.fileData && submission.fileName !== 'No file attached');
        const fileName = String(submission.fileName || 'No file attached');
        return `
            <article class="submission-card ${isReviewed ? 'reviewed' : 'pending'}">
                <div class="submission-header"><strong>${escapeHtml(submission.title)}</strong><span class="status-badge ${isReviewed ? 'status-reviewed' : 'status-pending'}">${isReviewed ? 'Reviewed' : 'Pending'}</span></div>
                <p><strong>Student:</strong> ${escapeHtml(submission.student)}</p>
                <p><strong>Competition:</strong> ${escapeHtml(submission.competition)}</p>
                <p><strong>Submitted:</strong> ${escapeHtml(formatDate(submission.submittedAt))}</p>
                ${submission.description ? `<p><strong>Project summary:</strong> ${escapeHtml(submission.description)}</p>` : ''}
                ${hasFile ? `<div class="file-actions"><p><strong>File:</strong> ${escapeHtml(fileName)}</p><button type="button" class="view-file-btn" onclick="viewFile(${id})">View file</button><button type="button" class="download-file-btn" onclick="downloadFile(${id})">Download</button></div>` : '<p><strong>File:</strong> No file attached</p>'}
                ${isReviewed ? `<div class="score-display"><span class="score-label">Score given:</span><span class="score-value">${escapeHtml(Number(scores[submission.id]))}/100</span></div>${feedback[submission.id] ? `<div class="feedback-section"><h3>Judge feedback</h3><p>${escapeHtml(feedback[submission.id])}</p></div>` : ''}` : `<div class="review-form"><div class="score-input-group"><label for="score_${id}">Score (0–100)</label><input type="number" id="score_${id}" min="0" max="100" required placeholder="Enter score"></div><div class="feedback-input-group"><label for="feedback_${id}">Feedback</label><textarea id="feedback_${id}" rows="3" placeholder="Share constructive feedback"></textarea></div><button type="button" onclick="saveReview(${id})">Submit review</button></div>`}
            </article>`;
    };

    container.innerHTML = `
        <section class="review-section"><h2>Pending reviews <span class="status-badge status-pending">${pending.length}</span></h2>${pending.length ? pending.map(submission => renderSubmission(submission, false)).join('') : '<p class="empty-message">No pending reviews. New student submissions will appear here.</p>'}</section>
        ${reviewed.length ? `<section class="review-section"><h2>Completed reviews <span class="status-badge status-reviewed">${reviewed.length}</span></h2>${reviewed.map(submission => renderSubmission(submission, true)).join('')}</section>` : ''}`;

    updateJudgeStats();
}

function viewFile(submissionId) {
    const safeId = Number(submissionId);
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const submission = submissions.find(item => Number(item.id) === safeId);

    if (!Number.isSafeInteger(safeId) || !submission || !submission.fileData || !String(submission.fileData).startsWith('data:')) {
        showNotification('File not found or cannot be previewed.', 'error');
        return;
    }

    const modal = document.createElement('div');
    modal.className = 'file-preview-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', `Preview ${submission.fileName || 'uploaded file'}`);
    modal.addEventListener('click', event => { if (event.target === modal) modal.remove(); });

    let previewContent = '';
    const fileType = String(submission.fileType || '');
    const fileName = String(submission.fileName || 'file');
    const safeFileData = escapeHtml(submission.fileData);
    const safeFileName = escapeHtml(fileName);

    if (fileType.startsWith('image/')) {
        previewContent = `<img src="${safeFileData}" alt="Preview of ${safeFileName}">`;
    } else if (fileType === 'application/pdf') {
        previewContent = `<iframe src="${safeFileData}" title="PDF preview of ${safeFileName}" sandbox=""></iframe>`;
    } else if (fileType.startsWith('text/') || /\\.(txt|md)$/i.test(fileName)) {
        const base64Content = String(submission.fileData).split(',')[1] || '';
        const textContent = atob(base64Content);
        previewContent = `<pre>${escapeHtml(textContent)}</pre>`;
    } else {
        previewContent = `<div class="file-unavailable"><p><strong>${safeFileName}</strong></p><p>This file type cannot be previewed directly.</p><button type="button" class="download-file-btn" onclick="downloadFile(${safeId}); this.closest('.file-preview-modal').remove()">Download file</button></div>`;
    }

    modal.innerHTML = `<div class="file-preview-content"><div class="file-preview-header"><h3>${safeFileName}</h3><button type="button" class="close-preview" aria-label="Close file preview" onclick="this.closest('.file-preview-modal').remove()">Close</button></div><div class="file-preview-body">${previewContent}</div></div>`;
    document.body.appendChild(modal);
    modal.querySelector('.close-preview')?.focus();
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
    const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(text ?? '').replace(/[&<>"']/g, character => replacements[character]);
}

function saveReview(id) {
    const scoreInput = document.getElementById("score_" + id);
    const feedbackInput = document.getElementById("feedback_" + id);
    
    if (!scoreInput) return;
    const scoreValue = Number(scoreInput.value);
    const feedbackValue = feedbackInput ? feedbackInput.value.trim() : "";

    if (scoreInput.value === "" || !Number.isFinite(scoreValue) || scoreValue < 0 || scoreValue > 100) {
        showNotification("Please enter a valid score between 0 and 100.", "error");
        scoreInput.focus();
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
    const container = document.getElementById('leaderboardList');
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const scores = JSON.parse(localStorage.getItem('scores') || '{}');
    const result = submissions
        .map(submission => ({
            student: submission.student,
            title: submission.title,
            competition: submission.competition,
            score: Number(scores[submission.id]),
            submittedAt: submission.submittedAt
        }))
        .filter(submission => Number.isFinite(submission.score) && submission.score >= 0 && submission.score <= 100)
        .sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));

    if (result.length === 0) {
        container.innerHTML = '<p class="empty-message">No scored submissions yet. Judge reviews entered in this browser will appear here.</p>';
        return;
    }

    container.innerHTML = `
        <div class="table-wrap" role="region" aria-label="Leaderboard" tabindex="0">
            <table class="leaderboard-table">
                <caption class="sr-only">Competition leaderboard ranked by judge score</caption>
                <thead><tr><th scope="col">Rank</th><th scope="col">Student</th><th scope="col">Project</th><th scope="col">Competition</th><th scope="col">Score</th></tr></thead>
                <tbody>${result.map((submission, index) => `
                    <tr class="rank-${Math.min(index + 1, 3)}">
                        <td>${getMedalHTML(index + 1)}</td>
                        <td>${escapeHtml(submission.student)}</td>
                        <td>${escapeHtml(submission.title)}</td>
                        <td>${escapeHtml(submission.competition)}</td>
                        <td><strong>${submission.score}</strong>/100</td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}

function startLeaderboardRefresh() {
    stopLeaderboardRefresh();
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
    return `<span class="medal" aria-label="Rank ${rank}">${String(rank).padStart(2, '0')}</span>`;
}

// ================= WINNER =================
function loadWinner() {
    const container = document.getElementById('winnerBox');
    if (!container) return;

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const scores = JSON.parse(localStorage.getItem('scores') || '{}');
    const scoredSubmissions = submissions
        .map(submission => ({ ...submission, score: Number(scores[submission.id]) }))
        .filter(submission => Number.isFinite(submission.score) && submission.score >= 0 && submission.score <= 100)
        .sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));

    if (scoredSubmissions.length === 0) {
        container.innerHTML = '<p class="empty-message">No scored projects yet. The podium will appear after a judge submits a review.</p>';
        return;
    }

    container.innerHTML = `
        <div class="podium-grid" aria-label="Top three scored projects">
            ${scoredSubmissions.slice(0, 3).map((submission, index) => `
                <article class="podium-card podium-rank-${index + 1} ${index === 0 ? 'winner-card' : ''}">
                    <span class="podium-place">${index === 0 ? 'Top score' : `Rank ${index + 1}`}</span>
                    <span class="podium-number" aria-hidden="true">0${index + 1}</span>
                    <h2 class="winner-name">${escapeHtml(submission.student)}</h2>
                    <p class="winner-project">${escapeHtml(submission.title)}</p>
                    <p class="winner-competition">${escapeHtml(submission.competition)}</p>
                    <p class="winner-score">${submission.score}<span>/100</span></p>
                </article>`).join('')}
        </div>`;
}

// ================= UTILITY FUNCTIONS =================
function isCompetitionOpen(deadline) {
    const value = String(deadline || '');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T23:59:59.999`) : new Date(value);
    return !Number.isNaN(date.getTime()) && date >= new Date();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Date unavailable';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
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
        activeCompetitions: competitions.filter(c => isCompetitionOpen(c.deadline)).length,
        totalSubmissions: submissions.length,
        reviewedSubmissions: Object.keys(scores).length,
        pendingReviews: submissions.length - Object.keys(scores).length
    };
}

// Auto-initialize shared page interactions after markup is available.
document.addEventListener('DOMContentLoaded', function() {
    displayUserInfo();

    document.querySelectorAll('[data-toggle-password]').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.getElementById(button.dataset.togglePassword);
            if (!input) return;
            const shouldShow = input.type === 'password';
            input.type = shouldShow ? 'text' : 'password';
            button.textContent = shouldShow ? 'Hide' : 'Show';
            button.setAttribute('aria-label', `${shouldShow ? 'Hide' : 'Show'} password`);
        });
    });

    const search = document.getElementById('competitionSearch');
    const statusFilter = document.getElementById('competitionStatusFilter');
    if (search) search.addEventListener('input', renderCompetitionDirectory);
    if (statusFilter) statusFilter.addEventListener('change', renderCompetitionDirectory);
    if (document.getElementById('competitionDirectory')) renderCompetitionDirectory();
});
