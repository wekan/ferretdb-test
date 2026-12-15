'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

test('only the MongoDB 3.2 fixture uses a driver older than the SRV fix', () => {
  const npm = JSON.parse(read('package-lock.json')).packages;
  const versions = {
    npm: Object.entries(npm).filter(([key, pkg]) =>
      key.endsWith('/mongodb') || pkg.name === 'mongodb').map(([, pkg]) => pkg.version),
    deno: Object.keys(JSON.parse(read('deno.lock')).npm)
      .filter(key => key.startsWith('mongodb@')).map(key => key.slice(8)),
    bun: Array.from(read('bun.lock').matchAll(/\["mongodb@([^"]+)"/g), match => match[1]),
  };
  for (const [name, drivers] of Object.entries(versions)) {
    assert.ok(drivers.includes('3.2.7'), name);
    assert.ok(drivers.length >= 2, name);
    for (const version of drivers) {
      if (version === '3.2.7') continue;
      assert.match(version, /^\d+\.\d+\.\d+$/);
      const [major, minor] = version.split('.').map(Number);
      assert.ok(major > 7 || (major === 7 && minor >= 8), name + ' resolves ' + version);
    }
  }
});

test('both legacy clients use only the direct loopback fixture', () => {
  for (const file of ['main.js', 'main-deno.js']) {
    const source = read(file);
    assert.match(source, /^const legacyuri = "mongodb:\/\/127\.0\.0\.1:27019";$/m);
    assert.deepEqual(source.match(/new MongoClientLegacy\([^,]+/g), ['new MongoClientLegacy(legacyuri']);
  }
});
