/**
 * Entry point: starts the web server on the configured port.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { createApp } = require('./app');
const { resolvePort } = require('./config');

const port = resolvePort(process.env);
createApp().listen(port, () => {
    console.log(`Dorm Messaging running at http://localhost:${port}`);
});
