/**
 * Builds the Express application: view engine, sessions, middleware and routes.
 *
 * Route handlers stay thin: they read the request, call model code, and render a
 * view. Validation and other significant logic belongs in tested model modules.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const path = require('node:path');
const express = require('express');
const session = require('express-session');
const { createAccountRouter } = require('./routes/account-routes');
const { createDormRouter } = require('./routes/dorm-routes');
const { createMessageRouter } = require('./routes/message-routes');
const { formatTimestamp } = require('./model/timestamp');

/**
 * Creates a configured Express application without starting a server,
 * so the app can be started by server.js or used directly in tests.
 *
 * @param {Object} options the app's dependencies
 * @param {import('./model/account-service').AccountService} options.accountService registers and checks accounts
 * @param {import('./model/dorm-selection-service').DormSelectionService} options.dormSelectionService stores dorm choices
 * @param {import('./model/message-service').MessageService} options.messageService posts and lists messages
 * @param {import('./model/reply-service').ReplyService} options.replyService posts and lists replies
 * @param {string} options.sessionSecret secret used to sign session cookies
 * @returns {import('express').Express} the configured application
 */
function createApp({ accountService, dormSelectionService, messageService, replyService, sessionSecret }) {
    const app = express();

    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.use(express.urlencoded({ extended: false }));
    app.use(session({
        secret: sessionSecret,
        resave: false,
        saveUninitialized: false,
        cookie: { httpOnly: true, sameSite: 'lax' },
    }));
    app.use((request, response, next) => {
        response.locals.currentUsername = request.session.username || null;
        response.locals.formatTimestamp = formatTimestamp;
        next();
    });

    app.use(createAccountRouter(accountService));
    app.use(createDormRouter(dormSelectionService));
    app.use(createMessageRouter({ dormSelectionService, messageService, replyService }));

    return app;
}

module.exports = { createApp };
