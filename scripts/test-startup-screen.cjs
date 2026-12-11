const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');require('./shared-list-test-client.cjs');
const {startupPage}=require('../src/lib/startup-navigation.ts'),{defaultRouting}=require('../src/lib/routing/config.ts');const config=defaultRouting();
for(const locale of ['en','tr','es','ru']){const paths=config.pages.filter(p=>p.id==='media'||p.id.startsWith('media/')).map(p=>p.paths[locale]),keys=paths.map(path=>startupPage(path,config).key);assert(keys.every(k=>k===keys[0]));assert.notEqual(keys[0],startupPage(config.pages.find(p=>p.id==='news').paths[locale],config).key);}
const custom=structuredClone(config);custom.pages.find(p=>p.id==='media/video').paths.tr='/tr/film-arsivi';assert.equal(startupPage('/tr/film-arsivi',custom).key,startupPage('/tr/medya',custom).key);
assert.notEqual(startupPage('/en/news-detail',config,'slug=first').key,startupPage('/en/news-detail',config,'slug=second').key);
assert.equal(startupPage('/en/media/video',config,'tab=1').key,startupPage('/en/media/all-catalog',config,'tab=2').key);
function harness({ home = false, finished = false } = {}) {
  const hooks = [];
  const frames = new Map();
  const timers = new Map();
  const events = [];
  const dataset = finished ? { startupComplete: "true" } : {};
  const sibling = { inert: false, tagName: "MAIN" };
  let now = 0, serial = 0, index = 0, effect, cleanup;
  const host = {
    style: { setProperty() {} },
    querySelectorAll: () => [],
    querySelector: () => null,
    getBoundingClientRect: () => ({ width: 390, height: 844 }),
  };
  const react = {
    useRef(value) { return hooks[index++] ??= { current: value }; },
    useId() { return "test"; },
    useEffect(callback) { effect = callback; },
    useState(value) {
      const slot = hooks[index++] ??= { value };
      return [slot.value, next => { slot.value = next; }];
    },
  };
  const setTimeout = (callback, delay) => {
    timers.set(++serial, { callback, time: now + delay });
    return serial;
  };
  const clearTimeout = id => timers.delete(id);
  const requestAnimationFrame = callback => {
    frames.set(++serial, callback);
    return serial;
  };
  const media = { matches: false, addEventListener() {}, removeEventListener() {} };
  const timeline = { fromTo() {}, time() {}, progress() { return this; }, kill() {} };
  const context = {
    exports: {},
    require(name) {
      if (name === "react") return react;
      if (name === "gsap") return { gsap: { timeline: () => timeline } };
      if (name.includes("RoutingProvider")) return { useSitePathname: () => home ? "/" : "/production" };
      if (name.includes("startup-status")) return require("../src/lib/startup-status.ts");
      if (name.endsWith(".css")) return {};
      return require(name);
    },
    process: { env: { NODE_ENV: "test" } },
    performance: { now: () => now, mark() {}, measure: () => ({ duration: now }) },
    requestAnimationFrame, cancelAnimationFrame: id => frames.delete(id),
    setTimeout, clearTimeout, matchMedia: () => media,
    location: { hash: "" },
    sessionStorage: { setItem() {} },
    document: {
      documentElement: { dataset },
      fonts: { status: "loaded", ready: Promise.resolve() },
      body: { children: [host, sibling] },
      querySelectorAll: () => [],
      querySelector: () => null,
    },
    window: {
      setTimeout, clearTimeout, innerHeight: 844, scrollY: 0,
      addEventListener() {}, removeEventListener() {},
      dispatchEvent(event) { events.push(event.type); },
    },
    HTMLElement: Object,
    Event: class { constructor(type) { this.type = type; } },
    ResizeObserver: class { observe() {} disconnect() {} },
  };
  const source = fs.readFileSync("src/components/layout/StartupScreen.tsx", "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, context);
  const render = () => { index = 0; return context.exports.default(); };
  render();
  // Bind the rendered overlay before effects run, as React does in the browser.
  hooks[1].current = host;
  cleanup = effect();
  const advance = (duration, paint = true) => {
    const end = now + duration;
    while (now < end) {
      now = Math.min(now + 16, end);
      for (const [id, timer] of [...timers]) if (timer.time <= now && timers.delete(id)) timer.callback();
      if (paint) for (const [id, callback] of [...frames]) if (frames.delete(id)) callback(now);
    }
  };
  return { advance, dataset, sibling, events, progress: () => hooks.at(-1).value, render, cleanup };
}

const home = harness({ home: true });
assert.equal(home.sibling.inert, true);
home.advance(3400);
assert.equal(home.dataset.startupReady, undefined, "home waits for the hero");
assert.ok(home.progress() > 0 && home.progress() < 100);
home.dataset.heroReady = "true";
home.advance(1200);
assert.deepEqual(home.events, ["sempa:startup-reveal"]);
assert.equal(home.progress(), 100);
home.dataset.heroAssemblyProgress = "1";
home.advance(2100);
assert.deepEqual(home.events, ["sempa:startup-reveal", "sempa:startup-complete"]);
assert.equal(home.sibling.inert, false);
assert.equal(home.render(), null);
home.cleanup();

const background = harness({ home: true });
background.advance(12000, false);
assert.equal(background.dataset.startupComplete, "true", "paused animation frames cannot block startup");
assert.equal(background.sibling.inert, false);
background.cleanup();

const returning = harness({ finished: true });
returning.advance(12000);
assert.equal(returning.render(), null);
assert.deepEqual(returning.events, [], "a completed startup does not restart in the same document");

console.log("PASS: localized routing, home readiness, session skip and recovery with paused frames.");
