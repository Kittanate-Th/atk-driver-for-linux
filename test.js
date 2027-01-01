const assert = require('node:assert/strict')
const fs = require('node:fs')
const devices = require('./devices.json')
const rules = fs.readFileSync('71-atk-hub-desktop.rules', 'utf8').trim().split('\n')
assert.equal(rules.length, Object.keys(devices).length)
for (const [i, id] of Object.keys(devices).entries()) {
  const [v,p] = id.split(':')
  assert.equal(rules[i], `SUBSYSTEM=="hidraw", KERNEL=="hidraw*", ATTRS{idVendor}=="${v}", ATTRS{idProduct}=="${p}", TAG+="uaccess"`)
}
for (const id of ['373b:120a','373b:1251','373b:11e4','373b:11ec','3554:f502']) assert.ok(devices[id])
for (const id of ['373b:1203','373b:1204','373b:11ca','373b:11cb']) assert.ok(!devices[id])
for (const script of fs.readFileSync('offline/mouse/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(script[1])
console.log(rules.length, 'USB rules verified')

// Preserve the original desktop profile across Online upgrades and restarts.
const main = fs.readFileSync('main.js', 'utf8')
assert.match(main, /const online = session\.defaultSession\b/)
assert.match(main, /const offline = session\.fromPartition\('persist:offline-v2'\)/)
