/**
 * Express middleware that keeps logged-out visitors off pages that need an account.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

/** Page that logged-out visitors are sent to. */
const LOGIN_PATH = '/login';

/**
 * Lets the request continue if the session has a logged-in username;
 * otherwise redirects to the login page.
 *
 * @param {{session?: {username?: string}}} request the incoming request
 * @param {{redirect: function(string): void}} response the response, used only to redirect
 * @param {function(): void} next continues to the next handler
 */
function requireLogin(request, response, next) {
    const username = request.session && request.session.username;
    if (typeof username === 'string' && username !== '') {
        next();
        return;
    }
    response.redirect(LOGIN_PATH);
}

module.exports = { requireLogin, LOGIN_PATH };
