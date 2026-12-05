/**
 * Routes for registering, logging in and logging out. Handlers only read the
 * form, call AccountService and render or redirect; the rules live in the model.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const express = require('express');

/** Page shown after a successful login or registration. */
const HOME_PATH = '/';

/**
 * Starts a fresh session for the given user. A new session id on login stops
 * anyone who knew the old id from taking over the logged-in session.
 *
 * @param {import('express').Request} request the current request
 * @param {import('express').Response} response the current response
 * @param {string} username the user who just logged in
 * @param {function(Error): void} next passes session errors to Express
 */
function startSession(request, response, username, next) {
    request.session.regenerate((error) => {
        if (error) {
            next(error);
            return;
        }
        request.session.username = username;
        response.redirect(HOME_PATH);
    });
}

/**
 * Builds the router for /register, /login and /logout.
 *
 * @param {import('../model/account-service').AccountService} accountService registers and checks accounts
 * @returns {import('express').Router} the account routes
 */
function createAccountRouter(accountService) {
    const router = express.Router();

    router.get('/register', (request, response) => {
        response.render('register', { title: 'Create account', error: null, username: '' });
    });

    router.post('/register', (request, response, next) => {
        const { username, password, passwordConfirmation } = request.body || {};
        try {
            const account = accountService.register(username, password, passwordConfirmation);
            startSession(request, response, account.username, next);
        } catch (error) {
            response.status(400).render('register', { title: 'Create account', error: error.message, username });
        }
    });

    router.get('/login', (request, response) => {
        response.render('login', { title: 'Log in', error: null, username: '' });
    });

    router.post('/login', (request, response, next) => {
        const { username, password } = request.body || {};
        try {
            const account = accountService.login(username, password);
            startSession(request, response, account.username, next);
        } catch (error) {
            response.status(401).render('login', { title: 'Log in', error: error.message, username });
        }
    });

    router.post('/logout', (request, response, next) => {
        request.session.destroy((error) => {
            if (error) {
                next(error);
                return;
            }
            response.redirect('/login');
        });
    });

    return router;
}

module.exports = { createAccountRouter };
