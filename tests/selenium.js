const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');
const base = process.env.BASE;
const out = process.env.OUT;
const waitMs = 10000;
const records = [];
let driver;

async function items() {
    const response = await fetch(base + '/items');
    assert.equal(response.status, 200);
    return response.json();
}
async function rowTexts() {
    const rows = await driver.findElements(By.css('.item .name'));
    return Promise.all(rows.map(row => row.getText()));
}
async function countRows(n) {
    await driver.wait(async () => (await driver.findElements(By.css('.item'))).length === n, waitMs, 'row count ' + n);
}
async function page() {
    await driver.get(base);
    await driver.wait(until.elementLocated(By.css('form input')), waitMs);
}
async function resetFixture() {
    // run-tests.sh supplies a disposable server and a fresh SQLite database.
    for (const item of await items()) {
        const response = await fetch(base + '/items/' + item.id, { method: 'DELETE' });
        assert.equal(response.status, 200);
    }
    await page();
    await countRows(0);
}
const button = () => driver.findElement(By.css('button[type=submit]'));
async function add(name, n = 1) {
    await driver.findElement(By.css('form input')).sendKeys(name);
    await (await button()).click();
    await countRows(n);
    await driver.wait(async () => (await driver.findElement(By.css('form input')).getAttribute('value')) === '', waitMs);
}
async function toggle(completed) {
    await driver.findElement(By.css('.toggles')).click();
    const label = completed ? 'Mark item as incomplete' : 'Mark item as complete';
    await driver.wait(until.elementLocated(By.css('[aria-label="' + label + '"]')), waitMs);
    assert.equal(await driver.findElements(By.css('.item.completed')).then(rows => rows.length), Number(completed));
}
async function remove() {
    await driver.findElement(By.css('[aria-label="Remove Item"]')).click();
    await countRows(0);
    assert.equal((await items()).length, 0);
}
async function verifyName(name) {
    assert.deepEqual(await rowTexts(), [name]);
    const [stored] = await items();
    assert.equal(stored.name, name);
    assert.equal(stored.completed, false);
    return JSON.stringify(stored.name) + ' displayed and stored open';
}
async function check(id, run) {
    await resetFixture();
    let actual, status;
    try {
        actual = await run();
        status = 'PASS';
    } catch (error) {
        actual = error.message;
        status = 'FAIL';
    }
    fs.writeFileSync(path.join(out, id + '.png'), await driver.takeScreenshot(), 'base64');
    records.push({ id, actual, status });
    console.log(id + ' ' + status + ' | ' + actual);
}
async function run() {
    if (!base || !out || !base.startsWith('http://127.0.0.1:')) throw Error('Use bash run-tests.sh ui');
    const browser = process.env.BROWSER === 'firefox' ? 'firefox' : 'chrome';
    const builder = new Builder().forBrowser(browser);
    if (browser === 'chrome') {
        const options = new chrome.Options().windowSize({ width: 1100, height: 620 });
        if (!process.env.SHOW_BROWSER) options.addArguments('--headless');
        if (process.env.CHROME_BINARY) options.setChromeBinaryPath(process.env.CHROME_BINARY);
        if (process.getuid?.() === 0) options.addArguments('--no-sandbox');
        builder.setChromeOptions(options);
        if (process.env.CHROMEDRIVER) builder.setChromeService(new chrome.ServiceBuilder(process.env.CHROMEDRIVER).setHostname('127.0.0.1'));
    } else {
        const options = new firefox.Options();
        if (!process.env.SHOW_BROWSER) options.addArguments('-headless');
        builder.setFirefoxOptions(options);
    }
    driver = await builder.build();
    try {
        await check('TC01', async () => { await add('Book lab'); return verifyName('Book lab'); });
        await check('TC02', async () => {
            assert.equal(await (await button()).isEnabled(), false);
            assert.deepEqual(await items(), []);
            return 'Add Item disabled with empty field; 0 stored rows';
        });
        await check('TC03', async () => { await add('A'); return verifyName('A'); });
        await check('TC04', async () => { await add('AB'); return verifyName('AB'); });
        await check('TC05', async () => {
            await add('Print notes'); await toggle(true); assert.equal((await items())[0].completed, true);
            return 'Checked row; completed=true in storage';
        });
        await check('TC06', async () => {
            await add('Print notes'); await toggle(true); await toggle(false);
            assert.equal((await items())[0].completed, false); return 'Unchecked row; completed=false in storage';
        });
        await check('TC07', async () => { await add('Draft'); await remove(); return 'Open item removed; 0 stored rows'; });
        await check('TC08', async () => { await add('Draft'); await toggle(true); await remove(); return 'Completed item removed; 0 stored rows'; });
        await check('TC09', async () => {
            await add('Pack notes'); await toggle(true); await page();
            await driver.wait(until.elementLocated(By.css('.item.completed')), waitMs);
            assert.deepEqual(await rowTexts(), ['Pack notes']); return 'Pack notes stayed checked after reload';
        });
        await check('TC10', async () => {
            await add('Submit SQE'); await toggle(true); await toggle(false); await remove(); await page();
            await driver.wait(until.elementLocated(By.css('p.text-center')), waitMs);
            assert.deepEqual(await rowTexts(), []); return 'Open, done, reopened, removed; still absent after reload';
        });
        await check('TC11', async () => {
            await add('Reference item');
            await driver.findElement(By.css('form input')).sendKeys('   ');
            if (await (await button()).isEnabled()) {
                await (await button()).click();
                await driver.wait(async () => (await items()).length === 2 ||
                    (await driver.findElements(By.css('[role=alert]'))).length > 0, waitMs);
            }
            const all = await items();
            if (all.some(item => item.name === '   ')) {
                await countRows(2);
                throw Error('Three spaces accepted and saved; second row has no visible title');
            }
            assert.deepEqual(await rowTexts(), ['Reference item']); return 'Whitespace-only title blocked';
        });
        await check('TC12', async () => {
            const name = "Ali’s notes & café"; await add(name); await page(); await countRows(1);
            return verifyName(name);
        });
    } finally {
        fs.writeFileSync(path.join(out, 'execution.json'), JSON.stringify(records, null, 2));
        await driver.quit();
    }
    const failed = records.filter(record => record.status === 'FAIL').length;
    console.log(records.length + ' executed | ' + (records.length - failed) + ' passed | ' + failed + ' failed');
    if (failed) process.exitCode = 1;
}
run().catch(error => { console.error(error); process.exitCode = 2; });
