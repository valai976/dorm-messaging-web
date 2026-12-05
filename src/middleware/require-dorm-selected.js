/**
 * Express middleware that sends residents without a dorm to the dorm picker.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

/** Page where residents choose a dorm. */
const DORM_PICKER_PATH = '/dorms';

/**
 * Builds middleware that looks up the logged-in resident's dorm. If they have one it
 * is stored in response.locals.dorm for later handlers and views; if not, they are
 * redirected to the dorm picker. Use after requireLogin.
 *
 * @param {{getSelectedDorm: function(string): (Object|undefined)}} dormSelectionService looks up dorm choices
 * @returns {function(Object, Object, function(): void): void} the middleware
 * @throws {Error} if dormSelectionService lacks getSelectedDorm
 */
function requireDormSelected(dormSelectionService) {
    if (dormSelectionService === null || typeof dormSelectionService !== 'object'
            || typeof dormSelectionService.getSelectedDorm !== 'function') {
        throw new Error('A dorm selection service is required.');
    }
    return (request, response, next) => {
        const dorm = dormSelectionService.getSelectedDorm(request.session.username);
        if (dorm === undefined) {
            response.redirect(DORM_PICKER_PATH);
            return;
        }
        response.locals.dorm = dorm;
        next();
    };
}

module.exports = { requireDormSelected, DORM_PICKER_PATH };
