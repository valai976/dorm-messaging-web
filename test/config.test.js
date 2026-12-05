/**
 * Tests for resolvePort in src/config.js.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { resolvePort, DEFAULT_PORT } = require('../src/config');

describe('resolvePort', () => {
    it('returns the default port when PORT is not set', () => {
        assert.equal(resolvePort({}), DEFAULT_PORT);
    });

    it('returns the default port when PORT is blank', () => {
        assert.equal(resolvePort({ PORT: '   ' }), DEFAULT_PORT);
    });

    it('returns PORT as a number when it is valid', () => {
        assert.equal(resolvePort({ PORT: '8080' }), 8080);
    });

    it('ignores surrounding whitespace in PORT', () => {
        assert.equal(resolvePort({ PORT: ' 8080 ' }), 8080);
    });

    it('accepts the lowest and highest valid ports', () => {
        assert.equal(resolvePort({ PORT: '1' }), 1);
        assert.equal(resolvePort({ PORT: '65535' }), 65535);
    });

    it('rejects a PORT that is not a whole number', () => {
        assert.throws(() => resolvePort({ PORT: 'abc' }), /whole number/);
        assert.throws(() => resolvePort({ PORT: '80.5' }), /whole number/);
        assert.throws(() => resolvePort({ PORT: '-1' }), /whole number/);
    });

    it('rejects a PORT outside 1 to 65535', () => {
        assert.throws(() => resolvePort({ PORT: '0' }), /between/);
        assert.throws(() => resolvePort({ PORT: '65536' }), /between/);
    });

    it('rejects a missing environment', () => {
        assert.throws(() => resolvePort(null), /must be an object/);
        assert.throws(() => resolvePort(undefined), /must be an object/);
    });
});

const path = require('node:path');
const { resolveDataFolder, resolveSessionSecret } = require('../src/config');

describe('resolveDataFolder', () => {
    const projectRoot = path.resolve('project');

    it('defaults to the data folder inside the project', () => {
        assert.equal(resolveDataFolder({}, projectRoot), path.join(projectRoot, 'data'));
        assert.equal(resolveDataFolder({ DATA_DIR: '  ' }, projectRoot), path.join(projectRoot, 'data'));
    });

    it('uses DATA_DIR as an absolute path when set', () => {
        assert.equal(resolveDataFolder({ DATA_DIR: ' storage ' }, projectRoot), path.resolve('storage'));
    });

    it('rejects a missing environment', () => {
        assert.throws(() => resolveDataFolder(null, projectRoot), /must be an object/);
    });
});

describe('resolveSessionSecret', () => {
    it('uses SESSION_SECRET when set', () => {
        assert.equal(resolveSessionSecret({ SESSION_SECRET: 'abc' }), 'abc');
    });

    it('makes a different random secret each time when SESSION_SECRET is not set or blank', () => {
        const first = resolveSessionSecret({});
        const second = resolveSessionSecret({ SESSION_SECRET: ' ' });
        assert.equal(first.length, 64);
        assert.notEqual(first, second);
    });

    it('rejects a missing environment', () => {
        assert.throws(() => resolveSessionSecret(undefined), /must be an object/);
    });
});
