/**
 * Routes for choosing a dorm. Handlers only read the form, call
 * DormSelectionService and render or redirect.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const express = require('express');
const { DORMS } = require('../model/dorms');
const { requireLogin } = require('../middleware/require-login');

/**
 * Builds the router for /dorms.
 *
 * @param {import('../model/dorm-selection-service').DormSelectionService} dormSelectionService stores dorm choices
 * @returns {import('express').Router} the dorm routes
 */
function createDormRouter(dormSelectionService) {
    const router = express.Router();

    router.get('/dorms', requireLogin, (request, response) => {
        const selectedDorm = dormSelectionService.getSelectedDorm(request.session.username);
        response.render('dorms', { title: 'Choose your dorm', dorms: DORMS, selectedDorm, error: null });
    });

    router.post('/dorms', requireLogin, (request, response) => {
        const { dormId } = request.body || {};
        try {
            dormSelectionService.selectDorm(request.session.username, dormId);
            response.redirect('/');
        } catch (error) {
            const selectedDorm = dormSelectionService.getSelectedDorm(request.session.username);
            response.status(400).render('dorms', {
                title: 'Choose your dorm', dorms: DORMS, selectedDorm, error: error.message,
            });
        }
    });

    return router;
}

module.exports = { createDormRouter };
