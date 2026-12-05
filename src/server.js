/**
 * Entry point: loads saved data, builds the app and starts the web server.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const path = require('node:path');
const { createApp } = require('./app');
const { resolvePort, resolveDataFolder, resolveSessionSecret } = require('./config');
const { JsonFileStore } = require('./model/json-file-store');
const { AccountService } = require('./model/account-service');
const { DormSelectionService } = require('./model/dorm-selection-service');
const { MessageService } = require('./model/message-service');
const { ReplyService } = require('./model/reply-service');

const projectRoot = path.join(__dirname, '..');
const dataFolder = resolveDataFolder(process.env, projectRoot);
const accountService = new AccountService(new JsonFileStore(path.join(dataFolder, 'accounts.json')));

const dormSelectionService = new DormSelectionService(
    new JsonFileStore(path.join(dataFolder, 'dorm-selections.json')));

const messageService = new MessageService(new JsonFileStore(path.join(dataFolder, 'messages.json')));
const replyService = new ReplyService(new JsonFileStore(path.join(dataFolder, 'replies.json')), messageService);

const app = createApp({
    accountService,
    dormSelectionService,
    messageService,
    replyService,
    sessionSecret: resolveSessionSecret(process.env),
});
const port = resolvePort(process.env);
app.listen(port, () => {
    console.log(`Dorm Messaging running at http://localhost:${port}`);
});
