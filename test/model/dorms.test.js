/**
 * Tests for the dorm list and requireDorm.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { DORMS, requireDorm } = require('../../src/model/dorms');

describe('DORMS', () => {
    it('lists the three dorms from Project 1 with unique ids', () => {
        assert.deepEqual(DORMS.map((dorm) => dorm.name), ['North Hall', 'South Hall', 'East Hall']);
        assert.equal(new Set(DORMS.map((dorm) => dorm.id)).size, DORMS.length);
    });

    it('cannot be changed', () => {
        assert.throws(() => DORMS.push({ id: 'west-hall', name: 'West Hall' }), TypeError);
        assert.throws(() => {
            'use strict';
            DORMS[0].name = 'Renamed';
        }, TypeError);
    });
});

describe('requireDorm', () => {
    it('returns the dorm with the given id', () => {
        assert.equal(requireDorm('south-hall').name, 'South Hall');
    });

    it('rejects a missing or unknown id', () => {
        for (const badId of [undefined, '', 'west-hall', 'South Hall']) {
            assert.throws(() => requireDorm(badId), /choose a dorm from the list/);
        }
    });
});
