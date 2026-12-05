/**
 * Tests for DormSelectionService, using an in-memory store in place of a file.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { DormSelectionService } = require('../../src/model/dorm-selection-service');

/**
 * Creates a store that keeps data in memory and counts saves.
 *
 * @param {*} initialData what load() returns before anything is saved
 * @returns {{load: function(*): *, save: function(*): void, saveCount: number, data: *}} the fake store
 */
function createMemoryStore(initialData) {
    return {
        data: initialData,
        saveCount: 0,
        load(defaultValue) {
            return this.data === undefined ? defaultValue : this.data;
        },
        save(data) {
            this.data = JSON.parse(JSON.stringify(data));
            this.saveCount += 1;
        },
    };
}

describe('DormSelectionService', () => {
    describe('constructor', () => {
        it('rejects a missing store or one without load and save', () => {
            assert.throws(() => new DormSelectionService(undefined), /store with load and save/);
            assert.throws(() => new DormSelectionService({ load() {} }), /store with load and save/);
        });

        it('rejects saved data that is not an object', () => {
            for (const badData of [null, [], 'north-hall']) {
                assert.throws(() => new DormSelectionService(createMemoryStore(badData)), /must be an object/);
            }
        });

        it('rejects saved data with an unknown dorm id', () => {
            const store = createMemoryStore({ alex: 'west-hall' });
            assert.throws(() => new DormSelectionService(store), /choose a dorm/);
        });

        it('loads selections saved by an earlier service', () => {
            const store = createMemoryStore(undefined);
            new DormSelectionService(store).selectDorm('alex', 'east-hall');
            assert.equal(new DormSelectionService(store).getSelectedDorm('alex').name, 'East Hall');
        });
    });

    describe('selectDorm', () => {
        it('records and saves the choice', () => {
            const store = createMemoryStore(undefined);
            const dorm = new DormSelectionService(store).selectDorm('alex', 'north-hall');
            assert.equal(dorm.name, 'North Hall');
            assert.deepEqual(store.data, { alex: 'north-hall' });
        });

        it('replaces an earlier choice', () => {
            const service = new DormSelectionService(createMemoryStore(undefined));
            service.selectDorm('alex', 'north-hall');
            service.selectDorm('alex', 'south-hall');
            assert.equal(service.getSelectedDorm('alex').id, 'south-hall');
        });

        it('keeps each resident\'s choice separate', () => {
            const service = new DormSelectionService(createMemoryStore(undefined));
            service.selectDorm('alex', 'north-hall');
            service.selectDorm('sam', 'east-hall');
            assert.equal(service.getSelectedDorm('alex').id, 'north-hall');
            assert.equal(service.getSelectedDorm('sam').id, 'east-hall');
        });

        it('rejects an unknown dorm without saving', () => {
            const store = createMemoryStore(undefined);
            assert.throws(() => new DormSelectionService(store).selectDorm('alex', 'west-hall'), /choose a dorm/);
            assert.equal(store.saveCount, 0);
        });

        it('rejects a missing or blank username', () => {
            const service = new DormSelectionService(createMemoryStore(undefined));
            assert.throws(() => service.selectDorm(undefined, 'north-hall'), /log in first/);
            assert.throws(() => service.selectDorm('  ', 'north-hall'), /log in first/);
        });
    });

    describe('getSelectedDorm', () => {
        it('returns undefined before a resident chooses', () => {
            assert.equal(new DormSelectionService(createMemoryStore(undefined)).getSelectedDorm('alex'), undefined);
        });

        it('rejects a missing username', () => {
            const service = new DormSelectionService(createMemoryStore(undefined));
            assert.throws(() => service.getSelectedDorm(null), /log in first/);
        });
    });
});
