# Product Backlog

Dorm Messaging Web reimplements the Project 1 MVP as a Node.js web application.

## MVP scope

Residents can create an account, log in and out, choose a dorm, view and post
messages (with author and time), and view and add replies. The app rejects blank
required fields, duplicate usernames, incorrect login credentials, and blank
messages or replies. Data is saved between server restarts.

**Out of scope:** message editing or deletion, search, reporting, moderation,
pinned announcements.

## User stories

| ID | Priority | User story | Acceptance criteria |
|----|----------|------------|---------------------|
| PB-1 | High | As a new resident, I want to create an account with a username and password so that I can take part in my dorm's conversations. | Blank username or password is rejected with a message. A username already in use is rejected. A valid account is saved and the user is logged in. |
| PB-2 | High | As a resident, I want to log in so that I can post as myself. | Wrong username or password shows an error. Correct credentials start a session. Passwords are stored hashed, never as plain text. |
| PB-3 | High | As a logged-in resident, I want to log out so that others on the same computer cannot post as me. | Logging out ends the session and returns to the login page. Pages that need login redirect to it. |
| PB-4 | High | As a resident, I want to choose my dorm so that I see only my dorm's messages. | The dorm list is shown after login. The chosen dorm's feed opens. The choice can be changed. |
| PB-5 | High | As a resident, I want to see my dorm's messages with author and posting time so that I know what's going on. | Messages show author, time and text, newest first. An empty dorm shows a friendly empty message. |
| PB-6 | High | As a resident, I want to post a message to my dorm so that I can share news or ask a question. | Blank messages are rejected. A posted message appears in the feed with my username and the current time. |
| PB-7 | High | As a resident, I want to view the replies to a message so that I can follow a conversation. | Replies show author, time and text in the order posted. |
| PB-8 | High | As a resident, I want to reply to a message so that I can answer questions. | Blank replies are rejected. A posted reply appears under its message. |
| PB-9 | High | As a resident, I want accounts, messages and replies to be kept when the server restarts so that nothing is lost. | Data is stored in files and reloaded on startup. |
| PB-10 | Medium | As the developer, I want the app deployed to the cloud so that it can be reviewed from any browser. | The app runs on AWS or Azure at a public URL. Deployment steps are documented. |
