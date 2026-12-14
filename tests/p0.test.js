/* CivicVoice P0 tests — Node, no dependencies.
   Run with: node tests/p0.test.js */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

require('../app.js');
require('../map.js');

const CV = globalThis.CivicVoice;
const CVMap = globalThis.CVMap;

let passed = 0;
let failed = 0;
const failures = [];

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS  ' + name);
  } catch (err) {
    failed += 1;
    failures.push({ name, err });
    console.log('FAIL  ' + name + '\n      ' + (err && err.message ? err.message : String(err)));
  }
}

function storage(seed) {
  const data = Object.assign({}, seed || {});
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem(k, v) { data[k] = String(v); },
    removeItem(k) { delete data[k]; },
    clear() { Object.keys(data).forEach((k) => delete data[k]); },
    key(i) { return Object.keys(data)[i] || null; },
    get length() { return Object.keys(data).length; },
    _data: data
  };
}

function fixedNow(iso) {
  return () => new Date(iso);
}

function goodComplaint(overrides) {
  return Object.assign({
    id: 'GRV-2026-000001',
    reference: 'GRV-2026-000001',
    createdAt: '2026-11-29T10:00:00.000Z',
    language: 'en-IN',
    transcript: 'There is a big pothole near the bus stop in Kukatpally',
    english: 'There is a big pothole near the bus stop in Kukatpally.',
    category: {
      id: 'roads',
      label: 'Road damage',
      department: 'Municipal Roads & Engineering',
      slaHours: 72,
      simulated: true
    },
    urgency: 'high',
    urgencyReason: 'A safety or access problem that should be looked at soon.',
    location: { lat: 17.494793, lng: 78.399644 },
    locationVerified: true,
    locationLabel: 'Near Kukatpally bus stop',
    status: 'submitted',
    statusLabel: 'Submitted (simulated)',
    history: [{ status: 'submitted', at: '2026-11-29T10:00:00.000Z', note: 'Recorded in this browser. Department routing is simulated.' }],
    simulated: true
  }, overrides || {});
}

function validState(overrides) {
  return CV.makeState(Object.assign({
    transcript: 'There is a big pothole near the bus stop in Kukatpally',
    english: 'There is a big pothole near the bus stop in Kukatpally.',
    categoryId: 'roads',
    categoryStatus: 'ok',
    urgency: 'high'
  }, overrides || {}));
}

/* ------------------------------------------------------------- fake DOM */

function fakeElement(id) {
  const attrs = {};
  const listeners = {};
  return {
    id,
    innerHTML: '',
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    className: '',
    title: '',
    style: {},
    attrs,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener(name, fn) { listeners[name] = fn; },
    removeEventListener() {},
    dispatch(name, event) { if (listeners[name]) listeners[name](event); },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    removeAttribute(k) { delete attrs[k]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild() {},
    remove() {},
    focus() {},
    closest() { return null; }
  };
}

function fakeDocument() {
  const els = {};
  return {
    readyState: 'complete',
    title: '',
    documentElement: { lang: 'en-IN' },
    body: fakeElement('body'),
    getElementById(id) { return els[id] || (els[id] = fakeElement(id)); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement(tag) { return fakeElement(tag); },
    addEventListener() {},
    _els: els
  };
}

function fakeWindow(overrides) {
  return Object.assign({
    isSecureContext: true,
    location: { hash: '#/home', protocol: 'https:', hostname: 'localhost' },
    navigator: {},
    addEventListener() {},
    setTimeout(fn) { return setTimeout(fn, 0); },
    clearTimeout(id) { clearTimeout(id); },
    matchMedia() { return { matches: true }; }
  }, overrides || {});
}

/* --------------------------------------------------------- fake speech */

function speechHarness(options) {
  options = options || {};
  const timers = [];
  const win = {
    isSecureContext: options.secure !== false,
    location: { protocol: options.protocol || 'https:', hostname: options.hostname || 'localhost' },
    navigator: {},
    setTimeout(fn) { timers.push(fn); return timers.length; },
    clearTimeout(id) { if (id) timers[id - 1] = null; },
    matchMedia() { return { matches: true }; }
  };
  function FakeSR() {
    FakeSR.instances.push(this);
    this.start = function () { this.started = true; if (this.onstart) this.onstart(); };
    this.stop = function () { this.stopped = true; if (this.onend) this.onend(); };
    this.abort = function () { this.aborted = true; if (this.onend) this.onend(); };
    this.result = function (finalText, interimText) {
      const results = [];
      if (interimText) results.push({ 0: { transcript: interimText }, isFinal: false });
      if (finalText) results.push({ 0: { transcript: finalText }, isFinal: true });
      if (this.onresult) this.onresult({ resultIndex: 0, results });
    };
    this.error = function (code) { if (this.onerror) this.onerror({ error: code }); };
  }
  FakeSR.instances = [];
  if (options.supported !== false) win.SpeechRecognition = FakeSR;
  const monitor = { started: 0, stopped: 0, cb: null };
  const factory = () => ({
    start(cb) { monitor.started += 1; monitor.cb = cb; return Promise.resolve(true); },
    stop() { monitor.stopped += 1; }
  });
  let clock = options.clock || 0;
  const voice = CV.createVoice({
    window: win,
    monitorFactory: factory,
    now: () => clock,
    lang: 'en-IN'
  });
  return {
    win,
    voice,
    monitor,
    timers,
    instances: FakeSR.instances,
    flush() {
      const pending = timers.slice();
      timers.length = 0;
      pending.forEach((fn) => { if (typeof fn === 'function') fn(); });
    },
    tick(ms) { clock += ms; },
    now() { return clock; }
  };
}

/* ------------------------------------------------------------ fake maps */

function fakeLeaflet() {
  let markerCount = 0;
  const markerInstances = [];
  const map = {
    handlers: {},
    views: [],
    setView(center, zoom) { this.views.push([center, zoom]); return this; },
    on(name, fn) { this.handlers[name] = fn; },
    remove() { this.removed = true; },
    removeLayer() {},
    invalidateSize() {}
  };
  const L = {
    map() { return map; },
    tileLayer() { return { on() {}, addTo() {} }; },
    divIcon(o) { return o; },
    marker(initial) {
      markerCount += 1;
      let point = { lat: initial[0], lng: initial[1] };
      const handlers = {};
      const m = {
        addTo() { return m; },
        on(name, fn) { handlers[name] = fn; },
        setLatLng(value) { point = { lat: value[0], lng: value[1] }; return m; },
        getLatLng() { return point; },
        fire(name) { if (handlers[name]) handlers[name](); }
      };
      markerInstances.push(m);
      return m;
    }
  };
  return { L, map, markers() { return markerCount; }, marker(index) { return markerInstances[index]; } };
}

function appMapHarness(geocode) {
  const instances = [];
  const api = Object.assign({}, CVMap, {
    create(options) {
      const fake = fakeLeaflet();
      const instance = CVMap.create(Object.assign({}, options, { L: fake.L }));
      instances.push({ fake, instance, options });
      return instance;
    },
    geocode: geocode || CVMap.geocode
  });
  return { api, instances };
}

async function run() {
  /* ---------------------------------------------------------------- load */

  await test('app and map modules load with a stable public API', () => {
    assert.ok(CV, 'CivicVoice global missing');
    assert.strictEqual(CV.version, 'P0');
    assert.strictEqual(typeof CV.boot, 'function');
    assert.ok(CVMap, 'CVMap global missing');
    assert.strictEqual(typeof CVMap.create, 'function');
    assert.strictEqual(typeof CVMap.geocode, 'function');
  });

  await test('exactly 12 Indian speech locales are exposed', () => {
    const codes = CV.locales.map((l) => l.code);
    assert.deepStrictEqual(codes, ['en-IN', 'hi-IN', 'te-IN', 'ta-IN', 'kn-IN', 'ml-IN', 'mr-IN', 'gu-IN', 'bn-IN', 'pa-IN', 'or-IN', 'ur-IN']);
    assert.strictEqual(new Set(codes).size, 12);
  });

  await test('index.html includes the app, map, Leaflet 1.9.4 and noscript', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.ok(html.includes('id="view"'));
    assert.ok(html.includes('app.js'));
    assert.ok(html.includes('map.js'));
    assert.ok(html.includes('leaflet/1.9.4/leaflet.min.js'));
    assert.ok(html.includes('<noscript>'));
    assert.ok(html.includes('Simulated routing'));
  });

  await test('stylesheet implements the 440px shell, palette, 158px orb and reduced motion', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
    assert.ok(css.includes('max-width: 440px'));
    assert.ok(css.includes('#f8fafc'));
    for (const color of ['#fafafa', '#ffffff', '#161616', '#6b6b6b', '#e6e6e6', '#1d3fbb', '#fde6cf', '#a35a1c', '#2e7d5b']) {
      assert.ok(css.toLowerCase().includes(color), 'missing palette ' + color);
    }
    assert.ok(css.includes('width: 158px'));
    assert.ok(css.includes('#32b9f4') && css.includes('#5798f5') && css.includes('#c6b8ff') && css.includes('#f05aae'));
    assert.ok(css.includes('prefers-reduced-motion'));
    assert.ok(css.includes('.orb.is-listening'));
  });

  await test('orb mixes the gradient aura with the capsule + trail artwork', () => {
    const html = CV.views.home(CV.makeState());
    for (const part of ['orb-art', 'orb-track', 'orb-capsule', 'orb-trail', 'orb-sparks', 'orb-head']) {
      assert.ok(html.includes(part), 'missing ' + part);
    }
    const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
    assert.ok(css.includes('.orb-capsule'));
    assert.ok(css.includes('.orb.is-listening::before'));
    assert.ok(css.includes('width: 158px'));
    const art = CV.createOrbArt({ matchMedia: () => ({ matches: true }) }, null);
    assert.strictEqual(typeof art.sync, 'function');
    assert.strictEqual(typeof art.setLevel, 'function');
    art.setLevel(0.5);
    art.sync();
    art.stop();
  });

  await test('home shows the required question, orb copy, 12 languages and privacy text', () => {
    const html = CV.views.home(CV.makeState());
    assert.ok(html.includes('What would you like to report today?'));
    assert.ok(html.includes('Tap to speak'));
    assert.ok(html.includes('class="orb'));
    for (const l of CV.locales) assert.ok(html.includes(l.code));
    assert.ok(html.includes(CV.privacy));
    assert.strictEqual((html.match(/Voice typing uses your browser's speech service/g) || []).length, 1);
    assert.ok(html.includes('0 complaints stored'));
  });

  await test('both required disclaimer sentences are exact', () => {
    assert.strictEqual(CV.simulation, 'Routing is simulated in this prototype. No government system has been contacted.');
    assert.strictEqual(CV.privacy, "Voice typing uses your browser's speech service. CivicVoice does not save audio. Your complaints and profile are stored only in this browser, unencrypted. A place name may be sent to OpenStreetMap Nominatim to center the map. Clear local data in Settings if the device is shared.");
  });

  await test('all eighteen failure states have messages', () => {
    const keys = [];
    for (let i = 1; i <= 18; i += 1) {
      const key = 'F' + i;
      assert.ok(CV.messages[key] && CV.messages[key].length > 10, 'missing ' + key);
      keys.push(CV.messages[key]);
    }
    assert.strictEqual(new Set(keys).size, 18, 'failure messages must be distinct');
  });

  await test('required error copy is verbatim (F1, F3–F10, F14)', () => {
    assert.strictEqual(CV.messages.F1, 'No sound detected. Are you still there?');
    assert.strictEqual(CV.messages.F3, 'Non-English translation is not available in local mode. Please type or edit the complaint in English above. At least five words of English are required.');
    assert.strictEqual(CV.messages.F4, 'Nothing was captured. Please speak again or type your complaint.');
    assert.strictEqual(CV.messages.F5, "Voice typing isn't supported in this browser. Please type your complaint.");
    assert.strictEqual(CV.messages.F6, 'Voice typing needs a secure page. Please type your complaint instead.');
    assert.strictEqual(CV.messages.F7, 'Microphone permission was denied. You can allow it in your browser settings, or type your complaint.');
    assert.strictEqual(CV.messages.F8, 'No microphone was found. Please type your complaint.');
    assert.strictEqual(CV.messages.F9, 'Speech service is unreachable. Please type your complaint.');
    assert.strictEqual(CV.messages.F10, 'The map could not load. Check your internet connection. You can still type the location.');
    assert.ok(CV.messages.F14.includes('Select an urgency level'));
  });

  /* ------------------------------------------------------------- speech */

  await test('unsupported browser reports F5', () => {
    const h = speechHarness({ supported: false });
    h.voice.start('en-IN');
    assert.strictEqual(h.voice.getState().message, CV.messages.F5);
    assert.strictEqual(h.voice.getState().status, 'error');
  });

  await test('insecure page reports F6', () => {
    const h = speechHarness({ secure: false });
    h.voice.start('en-IN');
    assert.strictEqual(h.voice.getState().message, CV.messages.F6);
  });

  await test('permission denial reports F7 and leaves typing available', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    h.instances[0].error('not-allowed');
    const s = h.voice.getState();
    assert.strictEqual(s.message, CV.messages.F7);
    assert.strictEqual(s.listening, false);
    const html = CV.views.listen(CV.makeState({ voice: s }));
    assert.ok(html.includes('id="transcript"') && !html.includes('readonly'));
  });

  await test('missing microphone reports F8', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    h.instances[0].error('audio-capture');
    assert.strictEqual(h.voice.getState().message, CV.messages.F8);
  });

  await test('speech network does two silent retries, then F9', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    assert.strictEqual(h.voice.getState().status, 'listening');
    h.instances[0].error('network');
    assert.strictEqual(h.voice.getState().message, '');
    h.flush();
    assert.strictEqual(h.instances.length, 2);
    h.instances[1].error('network');
    h.flush();
    assert.strictEqual(h.instances.length, 3);
    assert.strictEqual(h.voice.getState().message, '');
    h.instances[2].error('network');
    assert.strictEqual(h.voice.getState().message, CV.messages.F9);
    assert.strictEqual(h.voice.getState().listening, false);
  });

  await test('interim and final results accumulate while recognition is live', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    const rec = h.instances[0];
    rec.result('', 'There is a');
    assert.strictEqual(h.voice.getState().interim, 'There is a');
    rec.result('There is a pothole', 'near the');
    const s = h.voice.getState();
    assert.strictEqual(s.final, 'There is a pothole');
    assert.strictEqual(s.interim, 'near the');
    assert.strictEqual(s.status, 'listening');
    assert.strictEqual(s.listening, true);
  });

  await test('stopping recognition preserves final words and stops listening', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    h.instances[0].result('There is a pothole', '');
    h.voice.stop();
    const s = h.voice.getState();
    assert.strictEqual(s.listening, false);
    assert.ok(s.final.includes('pothole'));
    assert.ok(h.monitor.stopped >= 1);
  });

  await test('five seconds below 0.04 shows F1 but keeps listening', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    assert.strictEqual(h.voice.getState().status, 'listening');
    h.monitor.cb(0.01);
    h.tick(4999);
    h.monitor.cb(0.01);
    assert.strictEqual(h.voice.getState().message, '');
    h.tick(1);
    h.monitor.cb(0.01);
    const s = h.voice.getState();
    assert.strictEqual(s.message, CV.messages.F1);
    assert.strictEqual(s.listening, true);
    assert.strictEqual(s.status, 'listening');
  });

  await test('silence detector resets on sound and alerts only once', () => {
    const d = CV.createSilenceDetector({ threshold: 0.04, ms: 5000 });
    assert.strictEqual(d.sample(0.01, 0), false);
    assert.strictEqual(d.sample(0.01, 5000), true);
    assert.strictEqual(d.sample(0.01, 9000), false);
    d.sample(0.2, 9500);
    assert.strictEqual(d.sample(0.01, 10000), false);
    assert.strictEqual(d.sample(0.01, 15000), true);
  });

  await test('route change cleanup stops recognition and the mic monitor', () => {
    const h = speechHarness();
    h.voice.start('en-IN');
    h.voice.destroy();
    assert.ok(h.monitor.stopped >= 1);
    assert.strictEqual(h.voice.getState().listening, false);
  });

  /* -------------------------------------------------------------- copy */

  await test('listen view surfaces F4 for an empty capture and allows typing', () => {
    const html = CV.views.listen(CV.makeState({ emptyAfterStop: true, transcript: '' }));
    assert.ok(html.includes(CV.messages.F4));
    assert.ok(html.includes('data-input="transcript"'));
    assert.ok(html.includes('Type instead'));
  });

  await test('check view shows interim-review guidance is not needed but F3 is', () => {
    const html = CV.views.check(CV.makeState({ transcript: 'రోడ్డు పాడైంది', english: '', englishNonLatin: true }));
    assert.ok(html.includes(CV.messages.F3));
    assert.ok(html.includes('Local analysis'));
  });

  /* ----------------------------------------------------------- analysis */

  await test('pothole maps to Roads with a 72h simulated SLA', () => {
    const a = CV.analyse('There is a big pothole near the bus stop in Kukatpally', 'en-IN');
    assert.strictEqual(a.category.status, 'ok');
    assert.strictEqual(a.category.categoryId, 'roads');
    const cat = CV.categoryById('roads');
    assert.strictEqual(cat.department, 'Municipal Roads & Engineering');
    assert.strictEqual(cat.slaHours, 72);
  });

  await test('one weak keyword (0.5) asks for clarification and assigns nothing', () => {
    const a = CV.analyse('There is a problem with the road', 'en-IN');
    assert.strictEqual(a.category.status, 'weak');
    assert.strictEqual(a.category.categoryId, null);
    assert.strictEqual(a.category.candidateId, 'roads');
    const state = CV.makeState({ transcript: 'There is a problem with the road', categoryStatus: 'weak', categoryCandidate: 'roads' });
    const html = CV.views.check(state);
    assert.ok(html.includes('Is this about road damage?'));
    assert.ok(html.includes('<option value="">Choose a category</option>'));
  });

  await test('zero matches and ties are uncertain and never auto-assigned', () => {
    const none = CV.analyse('hello there friend', 'en-IN');
    assert.strictEqual(none.category.status, 'none');
    assert.strictEqual(none.category.categoryId, null);
    const tie = CV.analyse('pothole and garbage', 'en-IN');
    assert.strictEqual(tie.category.status, 'tie');
    assert.strictEqual(tie.category.categoryId, null);
    const html = CV.views.check(CV.makeState({ transcript: 'pothole and garbage', categoryStatus: 'tie', english: 'There is a pothole and garbage on the road.' }));
    assert.ok(html.includes('could belong to more than one department'));
    assert.ok(html.includes('<option value="">Choose a category</option>'));
  });

  await test('urgency suggestion explains itself and is never pre-selected', () => {
    const critical = CV.analyse('There is a live wire on the street', 'en-IN');
    assert.strictEqual(critical.urgency.level, 'critical');
    assert.ok(critical.urgency.reason.length > 10);
    const state = CV.makeState({
      transcript: 'There is a live wire on the street',
      english: 'There is a live wire on the street near the school.',
      categoryId: 'lights',
      urgencySuggestion: critical.urgency
    });
    const html = CV.views.check(state);
    assert.ok(html.includes('Suggested:'));
    assert.ok(html.includes('Critical'));
    assert.ok(!/name="urgency" value="critical" checked/.test(html));
    assert.strictEqual(CV.gate(state).canSubmit, false);
  });

  await test('English gate needs five Latin-script words', () => {
    assert.strictEqual(CV.englishCheck('A big pothole here').ok, false);
    assert.strictEqual(CV.englishCheck('There is a big pothole here').ok, true);
    assert.strictEqual(CV.englishCheck('Mera road me pothole hai').ok, true, 'Latin code-mix counts');
    const nonEnglish = CV.englishCheck('रोड पर गड्ढा है');
    assert.strictEqual(nonEnglish.ok, false);
    assert.strictEqual(nonEnglish.nonLatin, true);
  });

  await test('translation rule blocks Telugu and keeps the exact F3 message', () => {
    const state = CV.makeState({
      transcript: 'కూకట్‌పల్లి బస్ స్టాప్ దగ్గర పెద్ద గుంత ఉంది',
      english: '',
      categoryId: 'roads',
      urgency: 'high'
    });
    const en = CV.englishCheck(state.english);
    assert.strictEqual(en.ok, false);
    assert.strictEqual(en.nonLatin, false);
    const g = CV.gate(state);
    assert.strictEqual(g.canSubmit, false);
    assert.ok(g.messages.includes(CV.messages.F3));
    const html = CV.views.check(CV.makeState({
      transcript: 'కూకట్‌పల్లి బస్ స్టాప్ దగ్గర పెద్ద గుంత ఉంది',
      englishNonLatin: true,
      categoryId: 'roads',
      urgency: 'high'
    }));
    assert.ok(html.includes(CV.messages.F3));
  });

  /* --------------------------------------------------------------- gate */

  await test('submit is disabled until English, category and urgency are valid', () => {
    const base = CV.makeState();
    assert.strictEqual(CV.gate(base).canSubmit, false);
    assert.ok(CV.gate(base).messages.some((m) => m === CV.messages.F14));
    assert.strictEqual(CV.gate(validState()).canSubmit, true);
    assert.strictEqual(CV.gate(validState({ urgency: '' })).canSubmit, false);
    assert.strictEqual(CV.gate(validState({ categoryId: '' })).canSubmit, false);
    assert.strictEqual(CV.gate(validState({ english: 'pothole near bus stop' })).canSubmit, false);
  });

  await test('check view renders a disabled Confirm & Submit until valid, then enables it', () => {
    const blocked = CV.views.check(CV.makeState({ english: 'A big pothole near the bus stop' }));
    assert.ok(/id="submit"[^>]* disabled/.test(blocked));
    assert.ok(blocked.includes('Confirm &amp; Submit'));
    const ready = CV.views.check(validState());
    assert.ok(!/id="submit"[^>]* disabled/.test(ready));
    assert.ok(ready.includes('All checks passed'));
  });

  await test('F14 unconfirmed urgency is enforced in state and in the view', () => {
    const s = validState({ urgency: '' });
    assert.strictEqual(CV.gate(s).canSubmit, false);
    assert.ok(CV.views.check(s).includes(CV.messages.F14));
  });

  /* ---------------------------------------------------------- reference */

  await test('one thousand references are unique and correctly formatted', () => {
    const store = CV.createStore({ storage: storage(), now: fixedNow('2026-11-29T10:00:00.000Z') });
    const seen = new Set();
    for (let i = 0; i < 1000; i += 1) {
      const res = store.nextReference();
      assert.ok(res.ok, 'reference generation failed at ' + i);
      assert.ok(/^GRV-\d{4}-\d{6}$/.test(res.reference), res.reference);
      seen.add(res.reference);
    }
    assert.strictEqual(seen.size, 1000);
    assert.strictEqual(seen.has('GRV-2026-000001'), true);
    assert.strictEqual(seen.has('GRV-2026-001000'), true);
  });

  await test('the reference counter resets for a new year and keeps six digits', () => {
    const seed = storage({ 'cv.refcounter': JSON.stringify({ year: 2025, n: 7 }) });
    const store = CV.createStore({ storage: seed, now: fixedNow('2026-01-02T00:00:00.000Z') });
    assert.strictEqual(store.nextReference().reference, 'GRV-2026-000001');
    assert.strictEqual(store.nextReference().reference, 'GRV-2026-000002');
  });

  await test('duplicate submit returns the same reference and only one complaint', () => {
    const store = CV.createStore({ storage: storage(), now: fixedNow('2026-11-29T10:00:00.000Z') });
    const input = {
      idempotencyKey: 'idem-abc',
      language: 'en-IN',
      transcript: 'There is a big pothole near the bus stop',
      english: 'There is a big pothole near the bus stop.',
      categoryId: 'roads',
      urgency: 'high',
      location: { lat: 17.49479349, lng: 78.39964411 },
      locationVerified: true
    };
    const first = store.createComplaint(input);
    const second = store.createComplaint(input);
    assert.ok(first.ok && second.ok);
    assert.strictEqual(second.duplicate, true);
    assert.strictEqual(first.complaint.reference, second.complaint.reference);
    assert.strictEqual(store.getComplaintCount(), 1);
    assert.strictEqual(first.complaint.location.lat, 17.494793);
    assert.strictEqual(first.complaint.location.lng, 78.399644);
    const third = store.createComplaint(Object.assign({}, input, { idempotencyKey: 'idem-def' }));
    assert.notStrictEqual(third.complaint.reference, first.complaint.reference);
  });

  await test('a fresh store has no seeded complaints', () => {
    const store = CV.createStore({ storage: storage() });
    assert.strictEqual(store.getComplaints().length, 0);
    assert.strictEqual(store.getLast(), null);
    assert.ok(CV.views.home(CV.makeState({ complaintCount: 0 })).includes('0 complaints stored'));
  });

  await test('references fail safely when the browser blocks storage', () => {
    const blocked = {
      getItem() { return null; },
      setItem() { throw new Error('quota'); },
      removeItem() {}
    };
    const store = CV.createStore({ storage: blocked });
    const res = store.createComplaint({ idempotencyKey: 'x', english: 'There is a pothole near the bus stop', categoryId: 'roads', urgency: 'high' });
    assert.strictEqual(res.ok, false);
    assert.ok(res.message);
    assert.strictEqual(store.saveDraft({ transcript: 'pothole' }).ok, false);
    assert.strictEqual(store.saveDraft({ transcript: 'pothole' }).code, 'F18');
  });

  /* -------------------------------------------------------------- draft */

  await test('draft round-trips through cv.draft storage', () => {
    const backing = storage();
    const store = CV.createStore({ storage: backing, now: fixedNow('2026-11-29T10:00:00.000Z') });
    store.saveDraft({ transcript: 'There is a pothole', english: 'There is a pothole near the bus stop.', lang: 'en-IN' });
    assert.ok(backing.getItem('cv.draft'), 'cv.draft missing');
    const store2 = CV.createStore({ storage: backing });
    const draft = store2.getDraft();
    assert.strictEqual(draft.transcript, 'There is a pothole');
    assert.strictEqual(draft.english, 'There is a pothole near the bus stop.');
    assert.strictEqual(CV.draftHasContent(draft), true);
  });

  await test('reload restores the draft and offers resume', () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole near the bus stop',
      english: 'There is a pothole near the bus stop.',
      lang: 'en-IN',
      stage: 'listen'
    });
    const doc = fakeDocument();
    const win = fakeWindow();
    const booted = CV.boot({ window: win, document: doc, storage: backing, now: fixedNow('2026-11-29T10:00:00.000Z') });
    assert.strictEqual(booted.ok, true);
    const state = CV.getState();
    assert.strictEqual(state.transcript, 'There is a pothole near the bus stop');
    assert.strictEqual(state.needsResume, true);
    assert.ok(doc.getElementById('view').innerHTML.includes('Resume draft'));
    assert.ok(doc.getElementById('view').innerHTML.includes('What would you like to report today?'));
  });

  await test('empty drafts are not persisted and discard clears cv.draft', () => {
    const backing = storage();
    const store = CV.createStore({ storage: backing });
    store.saveDraft({ transcript: '   ' });
    assert.strictEqual(backing.getItem('cv.draft'), null);
    store.saveDraft({ transcript: 'pothole' });
    assert.ok(backing.getItem('cv.draft'));
    store.clearDraft();
    assert.strictEqual(backing.getItem('cv.draft'), null);
  });

  /* ---------------------------------------------------------------- map */

  await test('India bounds accept Indian points and reject neighbours', () => {
    assert.strictEqual(CVMap.insideIndia(17.385, 78.4867), true);
    assert.strictEqual(CVMap.insideIndia(28.6139, 77.209), true);
    assert.strictEqual(CVMap.insideIndia(6.9271, 79.8612), false, 'Colombo');
    assert.strictEqual(CVMap.insideIndia(25.2048, 55.2708), false, 'Dubai');
    assert.strictEqual(CVMap.insideIndia('x', 78), false);
  });

  await test('pins round to six decimals and reject points outside India', () => {
    const placed = CVMap.pin.place(null, 17.49479349, 78.39964411);
    assert.strictEqual(placed.ok, true);
    assert.strictEqual(placed.pin.lat, 17.494793);
    assert.strictEqual(placed.pin.lng, 78.399644);
    assert.strictEqual(placed.pin.verified, false);
    const rejected = CVMap.pin.place(placed.pin, 25.2048, 55.2708);
    assert.strictEqual(rejected.ok, false);
    assert.strictEqual(rejected.reason, 'outside');
    assert.strictEqual(rejected.pin.lat, 17.494793);
    assert.strictEqual(CVMap.pin.clear(), null);
  });

  await test('verification is set only by confirmation and cleared by a move or removal', () => {
    let p = CVMap.pin.place(null, 17.494793, 78.399644).pin;
    assert.strictEqual(p.verified, false);
    p = CVMap.pin.confirm(p);
    assert.strictEqual(p.verified, true);
    p = CVMap.pin.place(p, 17.5, 78.4).pin;
    assert.strictEqual(p.verified, false);
    p = CVMap.pin.confirm(p);
    assert.strictEqual(CVMap.pin.clear(p), null);
  });

  await test('the map creates one marker, updates it, and reports manual dragging', () => {
    const fake = fakeLeaflet();
    const changed = [];
    const instance = CVMap.create({
      container: {},
      L: fake.L,
      lat: 17.4,
      lng: 78.4,
      onPin(lat, lng) { changed.push([lat, lng]); }
    });
    assert.ok(instance);
    assert.strictEqual(fake.markers(), 1);
    assert.strictEqual(instance.show(17.5, 78.5), true);
    assert.strictEqual(instance.show(17.6, 78.6), true);
    assert.strictEqual(fake.markers(), 1);
    fake.marker(0).setLatLng([17.7, 78.7]);
    fake.marker(0).fire('dragend');
    assert.deepStrictEqual(changed, [[17.7, 78.7]]);
    assert.deepStrictEqual(fake.marker(0).getLatLng(), { lat: 17.7, lng: 78.7 });
    instance.destroy();
  });

  await test('focusing a map location recenters without adding a marker', () => {
    const fake = fakeLeaflet();
    const instance = CVMap.create({ container: {}, L: fake.L, lat: null, lng: null });
    instance.focus(17.4, 78.4);
    assert.deepStrictEqual(fake.map.views[fake.map.views.length - 1], [[17.4, 78.4], 16]);
    assert.strictEqual(fake.markers(), 0);
    instance.destroy();
  });

  await test('map creation fails soft when Leaflet is missing', () => {
    const instance = CVMap.create({ container: {}, L: null, lat: 17.4, lng: 78.4 });
    assert.strictEqual(instance, null);
  });

  await test('geocoding is India-only, limited to five and always resolved', async () => {
    const seen = [];
    const results = Array.from({ length: 7 }, (_, i) => ({
      display_name: 'Place ' + i,
      lat: String(17 + i / 100),
      lon: String(78 + i / 100)
    }));
    const res = await CVMap.geocode('Kukatpally', {
      fetch: (url) => {
        seen.push(url);
        return Promise.resolve({ ok: true, json: () => Promise.resolve(results) });
      }
    });
    assert.strictEqual(seen.length, 1);
    assert.ok(seen[0].includes('countrycodes=in'));
    assert.ok(seen[0].includes('limit=5'));
    assert.ok(seen[0].includes('format=jsonv2'));
    assert.strictEqual(res.results.length, 5);
    assert.strictEqual(res.ok, true);
  });

  await test('geocoding network failure and empty results resolve with a reason', async () => {
    const net = await CVMap.geocode('Kukatpally', { fetch: () => Promise.reject(new Error('offline')) });
    assert.strictEqual(net.ok, false);
    assert.strictEqual(net.reason, 'network');
    const empty = await CVMap.geocode('Kukatpally', { fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }) });
    assert.strictEqual(empty.ok, false);
    assert.strictEqual(empty.reason, 'empty');
    const short = await CVMap.geocode('ab', { fetch: () => Promise.reject(new Error('must not run')) });
    assert.strictEqual(short.ok, false);
    assert.strictEqual(short.reason, 'invalid');
  });

  await test('geocoding discards null, zero and non-finite fallback coordinates', async () => {
    const res = await CVMap.geocode('Some area', {
      fetch: () => Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { display_name: 'Null coordinates', lat: null, lon: '78.4' },
          { display_name: 'Zero coordinates', lat: '0', lon: '0' },
          { display_name: 'Invalid coordinates', lat: 'NaN', lon: '78.4' },
          { display_name: 'Valid area', lat: '17.4', lon: '78.4' }
        ])
      })
    });
    assert.deepStrictEqual(res.results.map((result) => result.name), ['Valid area']);
    assert.deepStrictEqual([res.results[0].lat, res.results[0].lng], [17.4, 78.4]);
  });

  await test('rendering a check view without an app never invokes geocoding', () => {
    let calls = 0;
    const original = globalThis.fetch;
    globalThis.fetch = () => { calls += 1; return Promise.reject(new Error('no')); };
    try {
      CV.views.check(validState());
      assert.strictEqual(calls, 0);
    } finally {
      globalThis.fetch = original;
    }
  });

  await test('Check places and persists the complaint marker across rerenders and reloads', async () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole near the bus stop in Kukatpally',
      english: 'There is a pothole near the bus stop in Kukatpally.',
      categoryId: 'roads',
      urgency: 'high'
    });
    const queries = [];
    const map = appMapHarness((query) => {
      queries.push(query);
      return Promise.resolve({ ok: true, results: [{ name: 'Kukatpally, Hyderabad', lat: 17.4, lng: 78.4 }] });
    });
    const doc = fakeDocument();
    const win = fakeWindow({
      location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' },
      CVMap: map.api
    });
    assert.strictEqual(CV.boot({ window: win, document: doc, storage: backing }).ok, true);
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepStrictEqual(queries, ['Kukatpally']);
    assert.deepStrictEqual(CV.getState().pin, {
      lat: 17.4, lng: 78.4, verified: false, source: 'complaint', label: 'Kukatpally, Hyderabad'
    });
    assert.strictEqual(map.instances[0].fake.markers(), 1);
    assert.deepStrictEqual(JSON.parse(backing.getItem('cv.draft')).pin, CV.getState().pin);

    const english = doc.getElementById('english');
    english.value = 'There is a large pothole in Kukatpally.';
    doc.getElementById('view').dispatch('input', { target: english });
    assert.strictEqual(map.instances.length, 1, 'form input recreated the map');
    assert.strictEqual(map.instances[0].fake.markers(), 1, 'form input removed the marker');

    map.instances[0].fake.marker(0).setLatLng([17.5, 78.5]);
    map.instances[0].fake.marker(0).fire('dragend');
    assert.deepStrictEqual([CV.getState().pin.lat, CV.getState().pin.lng], [17.5, 78.5]);
    assert.deepStrictEqual(JSON.parse(backing.getItem('cv.draft')).pin, CV.getState().pin);

    const confirmation = doc.getElementById('pin-confirm');
    confirmation.checked = true;
    doc.getElementById('view').dispatch('change', { target: confirmation });
    assert.strictEqual(CV.getState().pin.verified, true);

    CV.render();
    assert.strictEqual(map.instances[0].fake.map.removed, true);
    assert.strictEqual(map.instances[1].fake.markers(), 1);
    assert.deepStrictEqual([map.instances[1].options.lat, map.instances[1].options.lng], [17.5, 78.5]);

    CV.boot({ window: win, document: doc, storage: backing });
    assert.deepStrictEqual([CV.getState().pin.lat, CV.getState().pin.lng], [17.5, 78.5]);
    assert.deepStrictEqual([map.instances[2].options.lat, map.instances[2].options.lng], [17.5, 78.5]);
    assert.strictEqual(map.instances[2].fake.markers(), 1);
  });

  await test('late geocoding responses cannot replace a newer selected location', async () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole in Kukatpally',
      english: 'There is a pothole in Kukatpally.',
      categoryId: 'roads',
      urgency: 'high',
      pin: { lat: 17.4, lng: 78.4, verified: true, source: 'map', label: 'Kukatpally' }
    });
    const requests = [];
    const map = appMapHarness((query) => new Promise((resolve) => requests.push({ query, resolve })));
    const doc = fakeDocument();
    const win = fakeWindow({
      location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' },
      CVMap: map.api
    });
    CV.boot({ window: win, document: doc, storage: backing });
    const input = doc.getElementById('placeQuery');
    const search = { getAttribute(name) { return name === 'data-action' ? 'search' : null; } };
    const startSearch = async (query) => {
      input.value = query;
      doc.getElementById('view').dispatch('click', { target: { closest() { return search; } } });
      await new Promise((resolve) => setImmediate(resolve));
    };

    await startSearch('Old locality');
    await startSearch('New locality');
    assert.deepStrictEqual(requests.map((request) => request.query), ['Old locality', 'New locality']);
    requests[1].resolve({ ok: true, results: [{ name: 'New locality, Hyderabad', lat: 17.6, lng: 78.6 }] });
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(doc.getElementById('placeResults').innerHTML.includes('New locality, Hyderabad'));

    const choice = {
      getAttribute(name) { return name === 'data-action' ? 'pick-place' : name === 'data-index' ? '0' : null; }
    };
    doc.getElementById('view').dispatch('click', { target: { closest() { return choice; } } });
    requests[0].resolve({ ok: true, results: [{ name: 'Old locality, Hyderabad', lat: 17.5, lng: 78.5 }] });
    await new Promise((resolve) => setImmediate(resolve));
    assert.strictEqual(CV.getState().pin.label, 'New locality, Hyderabad');
    assert.deepStrictEqual([CV.getState().pin.lat, CV.getState().pin.lng], [17.6, 78.6]);
  });

  await test('spoken addresses, localities and landmarks are sent as location-only lookup queries', async () => {
    const cases = [
      ['The pothole is at 14 Main Road, Jubilee Hills, Hyderabad.', '14 Main Road, Jubilee Hills, Hyderabad'],
      ['A pothole has opened in Kukatpally.', 'Kukatpally'],
      ['The drain is blocked near Charminar, Hyderabad.', 'Charminar, Hyderabad']
    ];
    for (const [english, expected] of cases) {
      const backing = storage();
      CV.createStore({ storage: backing }).saveDraft({
        transcript: english,
        english,
        categoryId: 'roads',
        urgency: 'high'
      });
      const queries = [];
      const map = appMapHarness((query) => {
        queries.push(query);
        return Promise.resolve({ ok: false, reason: 'empty', results: [] });
      });
      const doc = fakeDocument();
      const win = fakeWindow({
        location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' },
        CVMap: map.api
      });
      CV.boot({ window: win, document: doc, storage: backing });
      await new Promise((resolve) => setImmediate(resolve));
      assert.deepStrictEqual(queries, [expected]);
    }
  });

  await test('ambiguous matches wait for the user to select the incident location', async () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole near Central Park',
      english: 'There is a pothole near Central Park.',
      categoryId: 'roads',
      urgency: 'high'
    });
    const map = appMapHarness(() => Promise.resolve({
      ok: true,
      results: [
        { name: 'Central Park, Hyderabad', lat: 17.4, lng: 78.4 },
        { name: 'Central Park, Bengaluru', lat: 12.9, lng: 77.6 }
      ]
    }));
    const doc = fakeDocument();
    const win = fakeWindow({
      location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' },
      CVMap: map.api
    });
    CV.boot({ window: win, document: doc, storage: backing });
    await new Promise((resolve) => setImmediate(resolve));
    assert.strictEqual(CV.getState().pin, null);
    assert.strictEqual(map.instances[0].fake.markers(), 0);
    assert.ok(doc.getElementById('placeResults').innerHTML.includes('Several places match'));
    assert.ok(doc.getElementById('placeResults').innerHTML.includes('Central Park, Bengaluru'));

    const choice = {
      getAttribute(name) { return name === 'data-action' ? 'pick-place' : name === 'data-index' ? '1' : null; }
    };
    doc.getElementById('view').dispatch('click', { target: { closest() { return choice; } } });
    assert.deepStrictEqual([CV.getState().pin.lat, CV.getState().pin.lng], [12.9, 77.6]);
    assert.strictEqual(CV.getState().pin.label, 'Central Park, Bengaluru');
    assert.strictEqual(map.instances[0].fake.markers(), 1);
  });

  await test('a failed newer lookup preserves the last confirmed marker', async () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'Pothole near Kukatpally',
      english: 'There is a pothole near Kukatpally.',
      categoryId: 'roads',
      urgency: 'high',
      pin: { lat: 17.4, lng: 78.4, verified: true, source: 'map', label: 'Kukatpally, Hyderabad' }
    });
    const map = appMapHarness(() => Promise.resolve({ ok: false, reason: 'network', results: [] }));
    const doc = fakeDocument();
    const win = fakeWindow({
      location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' },
      CVMap: map.api
    });
    CV.boot({ window: win, document: doc, storage: backing });
    const input = doc.getElementById('placeQuery');
    input.value = 'New place name';
    const search = { getAttribute(name) { return name === 'data-action' ? 'search' : null; } };
    doc.getElementById('view').dispatch('click', { target: { closest() { return search; } } });
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepStrictEqual([CV.getState().pin.lat, CV.getState().pin.lng], [17.4, 78.4]);
    assert.strictEqual(CV.getState().pin.verified, true);
    assert.strictEqual(map.instances[0].fake.markers(), 1);
    assert.ok(doc.getElementById('placeResults').innerHTML.includes('Your current pin was kept'));
  });

  await test('editing complaint text updates automatic routing but preserves a manual category', () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole near Kukatpally',
      english: 'There is a pothole near Kukatpally.',
      categoryId: 'roads',
      urgency: 'high'
    });
    const doc = fakeDocument();
    const win = fakeWindow({ location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' } });
    assert.strictEqual(CV.boot({ window: win, document: doc, storage: backing }).ok, true);

    const english = doc.getElementById('english');
    english.value = 'A drain is blocked and sewage is overflowing near Kukatpally.';
    doc.getElementById('view').dispatch('input', { target: english });
    assert.ok(doc.getElementById('routing').innerHTML.includes('Drainage &amp; Sewerage'));
    assert.strictEqual(doc.getElementById('category').value, 'drainage');

    const category = doc.getElementById('category');
    category.value = 'pollution';
    doc.getElementById('view').dispatch('change', { target: category });
    english.value = 'A drain is blocked near Kukatpally.';
    doc.getElementById('view').dispatch('input', { target: english });
    assert.ok(doc.getElementById('routing').innerHTML.includes('Pollution Control Board'));
  });

  await test('successful submission clears the complaint draft and input state', () => {
    const backing = storage();
    CV.createStore({ storage: backing }).saveDraft({
      transcript: 'There is a pothole near Kukatpally',
      english: 'There is a pothole near Kukatpally.',
      categoryId: 'roads',
      urgency: 'high'
    });
    const doc = fakeDocument();
    const win = fakeWindow({ location: { hash: '#/check', protocol: 'https:', hostname: 'localhost' } });
    assert.strictEqual(CV.boot({ window: win, document: doc, storage: backing }).ok, true);
    const submit = {
      disabled: false,
      textContent: '',
      getAttribute(name) { return name === 'data-action' ? 'submit' : null; }
    };
    doc.getElementById('view').dispatch('click', {
      target: { closest() { return submit; } }
    });
    assert.strictEqual(CV.getState().transcript, '');
    assert.strictEqual(CV.getState().english, '');
    assert.strictEqual(backing.getItem('cv.draft'), null);
    assert.strictEqual(CV.createStore({ storage: backing }).getComplaintCount(), 1);
  });

  await test('user and Nominatim text is escaped', () => {
    const payload = '<img src=x onerror="alert(1)">';
    const html = CV.views.check(validState({ typedLocation: payload, english: payload + ' pothole near the bus stop' }));
    assert.ok(!html.includes('<img src=x'));
    assert.ok(html.includes('&lt;img'));
    const complaint = goodComplaint({ english: payload, locationLabel: payload });
    const success = CV.views.success(CV.makeState({ complaint }));
    assert.ok(!success.includes('<img src=x'));
    const detail = CV.views.complaint(CV.makeState({ complaint }));
    assert.ok(!detail.includes('<img src=x'));
    assert.strictEqual(CV.esc('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  });

  /* ------------------------------------------------------------ success */

  await test('success shows the reference, read-aloud and the exact simulation sentence once', () => {
    const html = CV.views.success(CV.makeState({ complaint: goodComplaint() }));
    assert.ok(html.includes('GRV-2026-000001'));
    assert.ok(html.includes('Read aloud'));
    assert.ok(html.includes(CV.simulation));
    assert.strictEqual(html.split(CV.simulation).length - 1, 1);
    assert.ok(html.includes('72h simulated SLA'));
    assert.ok(html.includes('#/complaint/GRV-2026-000001'));
  });

  await test('complaint detail shows simulated status and stored fields', () => {
    const html = CV.views.complaint(CV.makeState({ complaint: goodComplaint() }));
    assert.ok(html.includes('Submitted (simulated)'));
    assert.ok(html.includes('Municipal Roads &amp; Engineering'));
    assert.ok(html.includes('Verified pin'));
    assert.ok(html.includes('17.494793'));
    assert.ok(html.includes(CV.simulation));
  });

  await test('submitted records preserve language, transcript and a simulated timeline', () => {
    const store = CV.createStore({ storage: storage(), now: fixedNow('2026-11-29T10:00:00.000Z') });
    const res = store.createComplaint({
      idempotencyKey: 'k1',
      language: 'hi-IN',
      transcript: 'बस स्टॉप के पास गड्ढा है',
      english: 'There is a pothole near the bus stop.',
      categoryId: 'roads',
      urgency: 'medium',
      urgencyReason: 'Affects daily life.',
      location: null,
      locationLabel: ''
    });
    assert.ok(res.ok);
    assert.strictEqual(res.complaint.language, 'hi-IN');
    assert.strictEqual(res.complaint.location, null);
    assert.strictEqual(res.complaint.category.simulated, true);
    assert.strictEqual(res.complaint.history[0].status, 'submitted');
    assert.ok(res.complaint.history[0].note.includes('simulated'));
    assert.strictEqual(store.getLast().id, res.complaint.id);
  });

  await test('every route has a view and unknown routes are handled', () => {
    const state = CV.makeState({ complaint: goodComplaint() });
    for (const name of ['home', 'listen', 'preparing', 'check', 'success', 'complaint']) {
      const html = CV.views[name](state);
      assert.strictEqual(typeof html, 'string');
      assert.ok(html.length > 40, name + ' view too small');
    }
    assert.ok(CV.views.notFound().includes('does not exist'));
  });

  await test('the app boots, renders home and records no seeded activity', () => {
    const doc = fakeDocument();
    const win = fakeWindow();
    const backing = storage();
    const booted = CV.boot({ window: win, document: doc, storage: backing });
    assert.strictEqual(booted.ok, true);
    const html = doc.getElementById('view').innerHTML;
    assert.ok(html.includes('What would you like to report today?'));
    assert.ok(html.includes(CV.privacy));
    assert.strictEqual(CV.getState().complaintCount, 0);
    assert.strictEqual(backing.getItem('cv.complaints'), null);
  });

  await test('preparing view lists all five local-analysis steps', () => {
    const a = CV.analyse('There is a big pothole near the bus stop', 'en-IN');
    const html = CV.views.preparing(CV.makeState({ analysis: a, prepStep: 2 }));
    for (const step of ['Check', 'Translate', 'Categorise', 'Extract', 'Prepare']) {
      assert.ok(html.includes(step), 'missing step ' + step);
    }
    assert.ok(html.includes('Local analysis'));
    assert.ok(html.includes('runs in this browser'));
  });

  /* ------------------------------------------------- P0 patch: expansion */

  await test('a fragment expands into a complete sentence that keeps the place', () => {
    const e = CV.expandComplaint({ transcript: 'pipeline broken in Nagole', english: 'pipeline broken in Nagole' });
    assert.ok(e.english.includes('Nagole'), 'place lost: ' + e.english);
    assert.ok(/^[A-Z]/.test(e.english), 'not capitalised: ' + e.english);
    assert.ok(/\.$/.test(e.english), 'not a complete sentence: ' + e.english);
    assert.ok(/\b(is|are|was|were|has|needs)\b/.test(e.english), 'no verb: ' + e.english);
    assert.ok(e.words > 5, 'expansion did not lengthen the text');
  });

  await test('expansion never adds location, scale, damage, impact or headcount', () => {
    const allowed = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'and', 'needs', 'inspection',
      'repair', 'in', 'at', 'near', 'there', 'no', 'not', 'of', 'to', 'this', 'it', 'please', 'has', 'have', 'on']);
    const fragments = ['pipeline broken in Nagole', 'garbage not collected near the market', 'streetlight not working at Ramanthapur'];
    for (const raw of fragments) {
      const e = CV.expandComplaint({ transcript: raw, english: raw });
      const said = new Set(raw.toLowerCase().match(/[a-z']+/g) || []);
      const added = (e.english.toLowerCase().match(/[a-z']+/g) || []).filter((w) => !said.has(w) && !allowed.has(w));
      assert.deepStrictEqual(added, [], raw + ' → ' + e.english + ' added: ' + added.join(', '));
      for (const n of e.english.match(/\d+/g) || []) {
        assert.ok(raw.includes(n), raw + ' → invented number ' + n);
      }
      for (const scale of ['dozens', 'hundreds', 'thousands', 'many', 'people affected', 'families affected', 'entire', 'whole']) {
        assert.ok(!e.english.toLowerCase().includes(scale) || raw.toLowerCase().includes(scale),
          raw + ' → invented scale word ' + scale);
      }
    }
  });

  await test('short English text shows the amber warning and submission still succeeds', () => {
    const transcript = 'pipeline broken in Nagole';
    const english = CV.expandComplaint({ transcript, english: transcript }).english;
    const state = validState({ transcript, english });
    const html = CV.views.check(state);
    assert.ok(html.includes(CV.shortWarningText), 'warning missing');
    assert.ok(/class="banner banner--warm[^"]*"/.test(html), 'warning is not amber');
    assert.ok(html.indexOf('id="shortWarningWrap"') > html.indexOf('id="english"'), 'warning is not under the draft');
    assert.strictEqual(CV.gate(state).canSubmit, true, 'the warning blocked submission');
    assert.ok(html.includes('data-action="submit">Confirm'), 'submit button was disabled');
    const store = CV.createStore({ storage: storage(), now: fixedNow('2026-11-29T10:00:00.000Z') });
    const res = store.createComplaint({ idempotencyKey: 'short-1', english, categoryId: 'roads', urgency: 'high', locationSource: '' });
    assert.strictEqual(res.ok, true, res.message);
    assert.ok(/^GRV-\d{4}-\d{6}$/.test(res.complaint.reference));
  });

  await test('each of the four details carries a spoken, answered or not-provided tag', () => {
    const isValid = (s) => s === 'spoken' || s === 'answered' || s === 'not provided';
    const e = CV.expandComplaint({ transcript: 'pipeline broken in Nagole', english: 'pipeline broken in Nagole' });
    assert.deepStrictEqual(e.details.map((d) => d.key), ['location', 'problemType', 'duration', 'impact']);
    e.details.forEach((d) => assert.ok(isValid(d.source), d.key + ' has source ' + d.source));
    const byKey = {};
    e.details.forEach((d) => { byKey[d.key] = d; });
    assert.strictEqual(byKey.location.source, 'spoken');
    assert.strictEqual(byKey.location.value, 'Nagole');
    assert.strictEqual(byKey.duration.source, 'not provided');
    assert.strictEqual(byKey.duration.value, '');
    const answered = CV.expandComplaint({
      transcript: 'pipeline broken in Nagole',
      english: 'pipeline broken in Nagole',
      answers: { duration: 'since Monday' }
    });
    assert.strictEqual(answered.details.filter((d) => d.key === 'duration')[0].source, 'answered');
    const html = CV.views.check(validState({ transcript: 'pipeline broken in Nagole', english: e.english }));
    assert.ok(html.includes('<span class="tag tag--green">spoken</span>'), 'spoken tag missing');
    assert.ok(html.includes('<span class="tag">not provided</span>'), 'not-provided tag missing');
  });

  await test('the review screen shows the original transcript beside the English text', () => {
    const transcript = 'pipeline broken in Nagole';
    const english = CV.expandComplaint({ transcript, english: transcript }).english;
    const html = CV.views.check(validState({ transcript, english }));
    const pairAt = html.indexOf('class="draft-pair"');
    const englishAt = html.indexOf('id="english"');
    const sourceAt = html.indexOf('id="originalTranscript"');
    assert.ok(pairAt > -1, 'draft pair missing');
    assert.ok(englishAt > pairAt && sourceAt > englishAt, 'transcript is not beside the draft');
    assert.ok(html.slice(sourceAt).includes(transcript), 'transcript text missing');
    assert.ok(html.includes('Your original words'), 'transcript is not labelled');
  });

  await test('valid unconfirmed pin coordinates survive draft storage and reload', () => {
    const backing = storage();
    // A draft left behind by the older build may still hold an unverified pin.
    const seed = CV.createStore({ storage: backing });
    seed.saveDraft({
      transcript: 'pothole in Kukatpally',
      english: 'There is a pothole in Kukatpally.',
      pin: { lat: 17.494793, lng: 78.399644, verified: false }
    });
    const doc = fakeDocument();
    const win = fakeWindow();
    const booted = CV.boot({ window: win, document: doc, storage: backing });
    assert.strictEqual(booted.ok, true);
    assert.strictEqual(CV.getState().pin.lat, 17.494793, 'unverified pin was not restored');
    CV.saveDraft();
    const stored = JSON.parse(backing.getItem('cv.draft'));
    assert.strictEqual(stored.pin.verified, false, 'unverified pin confirmation state was lost');
    assert.strictEqual(stored.pin.lat, 17.494793, 'unverified pin was not written back');
  });

  await test('the simulated portal is clearly labelled and read-only', () => {
    const html = CV.views.portal(CV.makeState({ complaint: goodComplaint() }));
    assert.ok(html.includes('Simulated municipal portal (prototype)'));
    assert.ok(!/Ministry|Municipal Corporation of|gov\.in|emblem/i.test(html), 'uses real government naming');
    assert.ok(html.includes('This is a simulation. No government system is contacted.'));
    for (const field of ['portal-title', 'portal-category', 'portal-department', 'portal-location',
      'portal-location-source', 'portal-urgency', 'portal-english', 'portal-reference']) {
      assert.ok(html.includes('id="' + field + '"'), 'missing field ' + field);
    }
    assert.ok(html.includes('readonly'), 'fields are not read-only');
    assert.ok(html.includes('href="#/success"'));
  });
}

run().then(() => {
  console.log('\n----------------------------------------');
  console.log('CivicVoice P0 tests: ' + passed + ' passed, ' + failed + ' failed, ' + (passed + failed) + ' total');
  if (failed) {
    console.log('\nFailures:');
    failures.forEach((f) => {
      console.log('- ' + f.name);
      console.log('  ' + (f.err && f.err.stack ? f.err.stack.split('\n').slice(0, 3).join('\n  ') : f.err));
    });
    process.exitCode = 1;
  }
}).catch((err) => {
  console.error('Test harness crashed', err);
  process.exitCode = 1;
});
