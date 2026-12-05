/**
 * Build check: confirms every JavaScript file in src, test and scripts parses
 * without syntax errors (the "all code compiles" CI requirement). Exits with
 * code 1 and lists the failing files if any do not.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const PROJECT_ROOT = path.join(__dirname, '..');
const CHECKED_FOLDERS = ['src', 'test', 'scripts'];

/**
 * Lists every .js file under a folder, including subfolders.
 *
 * @param {string} folder absolute path of the folder to search
 * @returns {string[]} absolute paths of the .js files found; empty if the folder does not exist
 */
function findJavaScriptFiles(folder) {
    if (!fs.existsSync(folder)) {
        return [];
    }
    return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const entryPath = path.join(folder, entry.name);
        if (entry.isDirectory()) {
            return findJavaScriptFiles(entryPath);
        }
        return entry.name.endsWith('.js') ? [entryPath] : [];
    });
}

const files = CHECKED_FOLDERS.flatMap((folder) => findJavaScriptFiles(path.join(PROJECT_ROOT, folder)));
const failedFiles = files.filter((file) => {
    const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    return result.status !== 0;
});

if (failedFiles.length > 0) {
    console.error(`Syntax errors in ${failedFiles.length} file(s):`);
    failedFiles.forEach((file) => console.error(`  ${path.relative(PROJECT_ROOT, file)}`));
    process.exit(1);
}
console.log(`Checked ${files.length} file(s): no syntax errors.`);
