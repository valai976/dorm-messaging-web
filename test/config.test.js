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
