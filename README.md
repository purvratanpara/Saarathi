# Saarathi

Saarathi is a static, browser-only competition-management prototype for students, institutions and judges. The interface supports competition publishing, project submissions, file preview/download, score-and-feedback review, a leaderboard and a winners page.

## Run locally

Open `index.html` in a browser, or serve this directory with any static HTTP server. No package installation or framework is required.

## Pages

- `index.html` — product landing page
- `competitions.html` — local opportunity directory with search and status filters
- `login-student.html`, `login-school.html`, `login-judge.html` — role-specific demo sign-in and registration
- `student.html`, `school.html`, `judge.html` — role-specific demo workspaces
- `leaderboard.html`, `winner.html` — scored-project views

## Important prototype limits

Accounts, competition records, submissions, scores and feedback are saved in browser storage. They are not shared between devices or users, and this is not production authentication or a secure multi-user service. Do not enter real passwords or sensitive personal information. Statistics and listings are populated from browser data; the landing page intentionally avoids fabricated adoption numbers.

## Technology

Semantic HTML, CSS and vanilla JavaScript. The visual system is responsive and includes reduced-motion support, keyboard focus styles, labeled forms and a mobile navigation menu.
