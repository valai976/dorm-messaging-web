/**
 * Builds the Express application: view engine, middleware and routes.
 *
 * Route handlers stay thin: they read the request, call model code, and render a
 * view. Validation and other significant logic belongs in tested model modules.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const path = require('node:path');
const express = require('express');

/**
 * Creates a configured Express application without starting a server,
 * so the app can be started by server.js or used directly in tests.
 *
 * @returns {import('express').Express} the configured application
 */
function createApp() {
    const app = express();

    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.use(express.urlencoded({ extended: false }));

    app.get('/', (request, response) => {
        response.render('index', { title: 'Dorm Messaging' });
    });

    return app;
}

module.exports = { createApp };
