/**
 * Tests for JsonFileStore. Each test uses its own temporary folder.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { JsonFileStore } = require('../../src/model/json-file-store');

describe('JsonFileStore', () => {
    let folder;

    beforeEach(() => {
        folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dorm-store-'));
    });

    afterEach(() => {
        fs.rmSync(folder, { recursive: true, force: true });
    });

    it('rejects a missing or blank file path', () => {
        assert.throws(() => new JsonFileStore(undefined), /file path is required/);
        assert.throws(() => new JsonFileStore('  '), /file path is required/);
    });

    it('returns the default value when the file does not exist', () => {
        const store = new JsonFileStore(path.join(folder, 'missing.json'));
        assert.deepEqual(store.load([]), []);
    });

    it('saves data and loads it back, creating missing folders', () => {
        const store = new JsonFileStore(path.join(folder, 'nested', 'data.json'));
        store.save({ accounts: [{ id: 1 }] });
        assert.deepEqual(store.load(null), { accounts: [{ id: 1 }] });
    });

    it('replaces earlier data and leaves no temporary file behind', () => {
        const filePath = path.join(folder, 'data.json');
        const store = new JsonFileStore(filePath);
        store.save([1]);
        store.save([2]);
        assert.deepEqual(store.load(null), [2]);
        assert.equal(fs.existsSync(`${filePath}.tmp`), false);
    });

    it('throws when the file is not valid JSON', () => {
        const filePath = path.join(folder, 'broken.json');
        fs.writeFileSync(filePath, '{ not json');
        assert.throws(() => new JsonFileStore(filePath).load([]), SyntaxError);
    });
});
