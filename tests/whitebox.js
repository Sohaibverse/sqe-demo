const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sqe-whitebox-'));
process.env.SQLITE_DB_LOCATION = path.join(dir, 'isolated.db');
const db = require('../app/src/persistence/sqlite');

async function run() {
    try {
        await db.init();
        assert.equal(await db.teardown(), undefined);
        console.log('W01 PASS | first close resolved with undefined');
        await assert.rejects(db.teardown, error => {
            assert.equal(error.code, 'SQLITE_MISUSE');
            console.log('W02 PASS | second close rejected with ' + error.code);
            return true;
        });
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
