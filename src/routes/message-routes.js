/**
 * Routes for the dorm message feed, single messages and replies. Handlers only
 * read the request, call MessageService and ReplyService, and render or redirect.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const express = require('express');
const { requireLogin } = require('../middleware/require-login');
const { requireDormSelected } = require('../middleware/require-dorm-selected');

const MESSAGE_NOT_FOUND = 'Message not found.';

/**
 * Builds the router for the feed (/), posting (/messages) and replies (/messages/:messageId).
 *
 * @param {Object} services the services the routes use
 * @param {import('../model/dorm-selection-service').DormSelectionService} services.dormSelectionService finds each resident's dorm
 * @param {import('../model/message-service').MessageService} services.messageService posts and lists messages
 * @param {import('../model/reply-service').ReplyService} services.replyService posts and lists replies
 * @returns {import('express').Router} the message routes
 */
function createMessageRouter({ dormSelectionService, messageService, replyService }) {
    const router = express.Router();
    const requireResident = [requireLogin, requireDormSelected(dormSelectionService)];

    /**
     * Renders the dorm feed with an optional error and the text the resident had typed.
     *
     * @param {import('express').Response} response the response to render into
     * @param {number} status the HTTP status code
     * @param {string|null} error the error to show, or null
     * @param {string} draft text to put back in the message box
     */
    function renderFeed(response, status, error, draft) {
        const { dorm } = response.locals;
        const messages = messageService.getMessagesForDorm(dorm.id).map((message) => ({
            message, replyCount: replyService.countReplies(message.id),
        }));
        response.status(status).render('index', { title: dorm.name, messages, error, draft });
    }

    /**
     * Renders one message with its replies, or a not-found page if it is not in the resident's dorm.
     *
     * @param {import('express').Response} response the response to render into
     * @param {string} messageIdParam the :messageId part of the URL
     * @param {number} status the HTTP status code when the message is found
     * @param {string|null} error the error to show, or null
     * @param {string} draft text to put back in the reply box
     */
    function renderMessage(response, messageIdParam, status, error, draft) {
        let message;
        try {
            message = messageService.getMessageInDorm(Number(messageIdParam), response.locals.dorm.id);
        } catch {
            response.status(404).render('not-found', { title: MESSAGE_NOT_FOUND });
            return;
        }
        const replies = replyService.getReplies(message.id);
        response.status(status).render('message', { title: 'Conversation', message, replies, error, draft });
    }

    router.get('/', requireResident, (request, response) => {
        renderFeed(response, 200, null, '');
    });

    router.post('/messages', requireResident, (request, response) => {
        const { content } = request.body || {};
        try {
            messageService.postMessage(request.session.username, response.locals.dorm.id, content);
            response.redirect('/');
        } catch (error) {
            renderFeed(response, 400, error.message, typeof content === 'string' ? content : '');
        }
    });

    router.get('/messages/:messageId', requireResident, (request, response) => {
        renderMessage(response, request.params.messageId, 200, null, '');
    });

    router.post('/messages/:messageId/replies', requireResident, (request, response) => {
        const { content } = request.body || {};
        const { messageId } = request.params;
        try {
            replyService.postReply(request.session.username, response.locals.dorm.id, Number(messageId), content);
            response.redirect(`/messages/${messageId}`);
        } catch (error) {
            renderMessage(response, messageId, 400, error.message, typeof content === 'string' ? content : '');
        }
    });

    return router;
}

module.exports = { createMessageRouter };
