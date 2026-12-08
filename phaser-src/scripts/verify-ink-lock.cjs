'use strict';
// Immutable lock: npm ci verifies the tarball, no runtime registry repair.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lock=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../package-lock.json'),'utf8'));
const entry=lock.packages['node_modules/inkjs'];
assert.equal(entry.version,'2.4.0');
assert.equal(entry.resolved,'https://registry.npmjs.org/inkjs/-/inkjs-2.4.0.tgz');
assert.match(entry.integrity,/^sha512-[A-Za-z0-9+/=]+$/);
console.log('INKJS_LOCK_INTEGRITY '+entry.integrity);
