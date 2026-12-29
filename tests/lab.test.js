const assert=require('node:assert/strict');
const core=require('../assets/lab-core.js');
const routes=require('../assets/data/public-routes.json').routes;
for(const {name,pass} of core.tests(routes)) { assert.ok(pass,name); console.log('PASS',name); }
console.log('All 12 checks passed.');
