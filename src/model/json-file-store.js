/**
 * Saves and loads data as a JSON file (replaces LocalStorage.java from Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const fs = require('node:fs');
const path = require('node:path');

/**
 * Reads and writes one JSON file. Writes go to a temporary file first and are
 * then renamed into place, so a crash mid-write never leaves a half-written file.
 */
class JsonFileStore {
    /**
     * @param {string} filePath path of the JSON file; it and its folder need not exist yet
     * @throws {Error} if filePath is missing or blank
     */
    constructor(filePath) {
        if (typeof filePath !== 'string' || filePath.trim() === '') {
            throw new Error('A storage file path is required.');
        }
        this.filePath = path.resolve(filePath);
    }

    /**
     * Reads the saved data.
     *
     * @param {*} defaultValue what to return when the file does not exist yet
     * @returns {*} the parsed contents of the file, or defaultValue if there is no file
     * @throws {Error} if the file exists but cannot be read or is not valid JSON
     */
    load(defaultValue) {
        if (!fs.existsSync(this.filePath)) {
            return defaultValue;
        }
        return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
    }

    /**
     * Replaces the file's contents with the given data, creating the folder if needed.
     *
     * @param {*} data any value JSON.stringify can convert
     * @throws {Error} if the file cannot be written
     */
    save(data) {
        fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
        const temporaryPath = `${this.filePath}.tmp`;
        fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2), 'utf8');
        fs.renameSync(temporaryPath, this.filePath);
    }
}

module.exports = { JsonFileStore };
