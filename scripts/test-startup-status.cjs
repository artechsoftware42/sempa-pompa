const assert=require('node:assert/strict'),vm=require('node:vm');require('./shared-list-test-client.cjs');const {startupCanComplete,SCROLL_RESET_BOOT,STARTUP_SESSION_BOOT,STARTUP_HOME_DEADLINE,STARTUP_PAGE_DEADLINE}=require('../src/lib/startup-status.ts');
const ready={elapsed:500,waiting:false,home:true,heroReady:true,fontsReady:true,imagesReady:true};assert(startupCanComplete(ready));assert(!startupCanComplete({...ready,heroReady:false}));assert(!startupCanComplete({...ready,waiting:true}));assert(!startupCanComplete({...ready,imagesReady:false}));assert(startupCanComplete({...ready,elapsed:3100,imagesReady:false,fontsReady:false}));assert(!startupCanComplete({...ready,home:true,elapsed:STARTUP_HOME_DEADLINE-1,heroReady:false}));assert(startupCanComplete({...ready,elapsed:STARTUP_HOME_DEADLINE,waiting:true,heroReady:false,imagesReady:false,fontsReady:false}));assert(startupCanComplete({...ready,home:false,elapsed:STARTUP_PAGE_DEADLINE,waiting:true,imagesReady:false,fontsReady:false}));
for(const hash of ['', '#factory']){const positions=[],context={history:{scrollRestoration:'auto'},location:{hash},window:{scrollTo:position=>positions.push(position)}};vm.runInNewContext(SCROLL_RESET_BOOT,context);assert.equal(context.history.scrollRestoration,'manual');assert.equal(positions.length,hash?0:1);if(!hash)assert.equal(positions[0].top,0);}
for (const type of ["navigate", "reload", "back_forward"]) for (const value of [null, "true"]) {
 const dataset = {};
 vm.runInNewContext(STARTUP_SESSION_BOOT, {
  document: { documentElement: { dataset } },
  sessionStorage: { getItem: () => value },
  performance: { getEntriesByType: () => [{type}] },
 });
 const skipped = value === "true" && type !== "reload";
 assert.deepEqual(dataset, skipped ? {startupReady:"true",startupComplete:"true"} : {});
}
console.log('PASS: startup waits for the home model; stalled fonts/images/GPU/navigation cannot wait indefinitely; boot disables restoration before hydration and preserves explicit anchors.');
