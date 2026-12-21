'use strict';

const assert = require('node:assert/strict');
const { Duplex } = require('node:stream');
const { test } = require('node:test');
const mysql = require('mysql2');

test('formats parameters safely when backslash escapes are disabled', () => {
  const stream = new Duplex({
    read() {},
    write(chunk, encoding, callback) { callback(); },
  });
  const connection = mysql.createConnection({ stream, noBackslashEscapes: true });
  try {
    assert.equal(connection.format('SELECT ?', ['alice']), "SELECT 'alice'");
    assert.equal(connection.format('SELECT ?', ["x' OR 1=1 -- "]), "SELECT 'x'' OR 1=1 -- '");
  } finally {
    connection.destroy();
  }
});
