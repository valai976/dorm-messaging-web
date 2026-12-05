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
const { requireLogin } = require('./middleware/require-login');

/**
 * Creates a configured Express application without starting a server,
 * so the app can be started by server.js or used directly in tests.
 *
 * @param {Object} options the app's dependencies
 * @param {import('./model/account-service').AccountService} options.accountService registers and checks accounts
 * @param {import('./model/dorm-selection-service').DormSelectionService} options.dormSelectionService stores dorm choices
 * @param {string} options.sessionSecret secret used to sign session cookies
 * @returns {import('express').Express} the configured application
 */
function createApp({ accountService, dormSelectionService, sessionSecret }) {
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
        next();
    });

    app.use(createAccountRouter(accountService));
    app.use(createDormRouter(dormSelectionService));

    app.get('/', requireLogin, (request, response) => {
        const dorm = dormSelectionService.getSelectedDorm(request.session.username);
        if (dorm === undefined) {
            response.redirect('/dorms');
            return;
        }
        response.render('index', { title: dorm.name, dorm });
    });

    return app;
}

module.exports = { createApp };
