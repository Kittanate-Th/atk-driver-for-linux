// Run with node. Evaluate the app's connection handlers against simulated WebHID events.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = require('node:fs').readFileSync('offline/mouse/index.html','utf8')
const section = (a,b) => html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const events = {}
let granted = [], retry
const context = vm.createContext({
  navigator:{hid:{getDevices:async()=>granted,addEventListener:(name,fn)=>events[name]=fn}},
  DEMO:false, IS_MOBILE:false, VID:0x373b, VID_OLD:0x3554, drv:null,
  setTimeout:fn=>{retry=fn},clearTimeout(){},disconnected(){context.drv=null},
  attach:async device=>{context.drv={device}}, $:()=>({}),toast:assert.fail
})
vm.runInContext(section('const MOUSE_FILTERS =','function remember(')+
  section('let opening =','async function attach(')+
  section("navigator.hid?.addEventListener('disconnect'",'function makeDemoMouse()'),context)
const wired = {vendorId:0x373b,productId:0x120a,collections:[{usagePage:0xff04,usage:2}]}
const dongle = {...wired,productId:0x11d9}
async function test(){
  granted=[wired]
  await context.autoConnect()
  assert.equal(context.drv.device,wired)
  granted=[dongle]
  events.disconnect({device:wired})
  await retry()
  assert.equal(context.drv.device,dongle)
  granted=[]
  events.disconnect({device:dongle})
  await retry()
  assert.equal(context.drv,null)
  granted=[dongle,wired]
  await context.autoConnect()
  assert.equal(context.drv,null)
  granted=[dongle]
  events.connect({device:dongle})
  await retry()
  assert.equal(context.drv.device,dongle)
  console.log('Cable and receiver handoff verified')
}
test().catch(e=>{console.error(e); process.exitCode=1})
