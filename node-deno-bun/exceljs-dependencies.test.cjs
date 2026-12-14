'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const lock = require('./package-lock.json');

test('the dependency graph excludes vulnerable glob copies', () => {
  for (const [location, dependency] of Object.entries(lock.packages)) {
    if (location.split('/').at(-1) !== 'glob') continue;
    const [major, minor, patch] = dependency.version.split('.').map(Number);
    assert.ok(
      /^\d+\.\d+\.\d+$/.test(dependency.version) &&
        (major > 14 || (major === 14 && (minor > 0 || patch >= 6))),
      location + ' resolves glob ' + dependency.version,
    );
  }
});

test('the fixture locks exclude the unused CSS selector parser', () => {
  for (const name of ['package-lock.json', 'bun.lock', 'deno.lock']) {
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, name), 'utf8'), /"css-what[@"/]/, name);
  }
});

test('ExcelJS can write and read a workbook through the existing import', async () => {
  const ExcelJS = require('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet('Board').getCell('A1').value = 'Card';
  const restored = new ExcelJS.Workbook();
  await restored.xlsx.load(await workbook.xlsx.writeBuffer());
  assert.equal(restored.getWorksheet('Board').getCell('A1').value, 'Card');
});
