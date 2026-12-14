/* CivicVoice — P0 prototype
   Vanilla JS. No backend, no keys. All routing, statuses and SLAs are simulated. */
(function () {
  'use strict';

  var VERSION = 'P0';

  var LOCALES = [
    { code: 'en-IN', name: 'English', native: 'English' },
    { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी' },
    { code: 'te-IN', name: 'Telugu', native: 'తెలుగు' },
    { code: 'ta-IN', name: 'Tamil', native: 'தமிழ்' },
    { code: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ml-IN', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'mr-IN', name: 'Marathi', native: 'मराठी' },
    { code: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'bn-IN', name: 'Bengali', native: 'বাংলা' },
    { code: 'pa-IN', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { code: 'or-IN', name: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'ur-IN', name: 'Urdu', native: 'اردو' }
  ];

  var CATEGORIES = [
    {
      id: 'roads', label: 'Road damage', department: 'Municipal Roads & Engineering', slaHours: 72,
      keywords: [
        ['pothole', 1], ['potholes', 1], ['crater', 1], ['bad road', 1], ['broken road', 1],
        ['road', 0.5], ['roads', 0.5], ['footpath', 0.5], ['sidewalk', 0.5], ['pavement', 0.5],
        ['speed breaker', 0.5], ['speed bump', 0.5], ['गड्ढा', 1], ['सड़क', 0.5], ['sadak', 0.5],
        ['gaddha', 1], ['రోడ్డు', 0.5], ['గుంత', 1], ['சாலை', 0.5], ['குழி', 1], ['ರಸ್ತೆ', 0.5],
        ['റോഡ്', 0.5], ['রাস্তা', 0.5], ['ਰੋਡ', 0.5], ['ରାସ୍ତା', 0.5], ['سڑک', 0.5], ['گڑھا', 1]
      ]
    },
    {
      id: 'garbage', label: 'Garbage & sanitation', department: 'Solid Waste Management', slaHours: 48,
      keywords: [
        ['garbage', 1], ['trash', 1], ['rubbish', 1], ['litter', 1], ['dump', 1], ['dumping', 1],
        ['kachra', 1], ['कचरा', 1], ['waste', 0.5], ['bin', 0.5], ['sweeper', 0.5], ['not collected', 1],
        ['చెత్త', 1], ['குப்பை', 1], ['ಕಸ', 1], ['ചപ്പ്', 0.5], ['আবর্জনা', 1], ['ਕੂੜਾ', 1],
        ['ଅଳିଆ', 1], ['کوڑا', 1]
      ]
    },
    {
      id: 'lights', label: 'Street lighting', department: 'Electrical — Street Lighting', slaHours: 48,
      keywords: [
        ['streetlight', 1], ['street light', 1], ['street lights', 1], ['light not working', 1],
        ['no light', 1], ['dark street', 1], ['hanging wire', 1], ['wire hanging', 1],
        ['lamp', 0.5], ['electric pole', 0.5], ['बत्ती', 0.5], ['लाइट', 1], ['batti', 0.5],
        ['విద్యుత్', 0.5], ['தெரு விளக்கு', 1], ['ಬೀದಿ ದೀಪ', 1], ['বাতি', 1], ['ਬੱਤੀ', 1],
        ['ବତୀ', 1], ['بتی', 1]
      ]
    },
    {
      id: 'water', label: 'Water supply', department: 'Water Supply & Sewerage Board', slaHours: 24,
      keywords: [
        ['no water', 1], ['water supply', 1], ['water leak', 1], ['pipe leak', 1], ['pipeline', 1],
        ['burst pipe', 1], ['tap', 0.5], ['water', 0.5], ['पानी', 1], ['paani', 1], ['pani', 1],
        ['నీళ్లు', 1], ['నీరు', 0.5], ['தண்ணீர்', 1], ['ನೀರು', 1], ['വെള്ളം', 1], ['পানি', 1],
        ['ਪਾਣੀ', 1], ['ପାଣି', 1], ['پانی', 1]
      ]
    },
    {
      id: 'drainage', label: 'Drainage & sewage', department: 'Drainage & Sewerage', slaHours: 24,
      keywords: [
        ['drainage', 1], ['blocked drain', 1], ['drain', 1], ['sewer', 1], ['sewage', 1],
        ['open manhole', 1], ['manhole', 1], ['waterlogging', 1], ['overflow', 0.5], ['nali', 1],
        ['नाली', 1], ['सीवर', 1], ['మురుగు', 1], ['கழிவுநீர்', 1], ['ಚರಂಡಿ', 1], ['ഓവ്', 0.5],
        ['ড্রেন', 1], ['ਨਾਲੀ', 1], ['ନାଳ', 1], ['نالی', 1]
      ]
    },
    {
      id: 'animals', label: 'Stray animals', department: 'Animal Husbandry & Veterinary', slaHours: 96,
      keywords: [
        ['stray dog', 1], ['stray dogs', 1], ['stray cattle', 1], ['stray cow', 1], ['dog bite', 1],
        ['monkey', 0.5], ['animal', 0.5], ['कुत्ता', 1], ['कुत्ते', 1], ['kutta', 1], ['కుక్క', 1],
        ['நாய்', 1], ['ನಾಯಿ', 1], ['നായ', 1], ['কুকুর', 1], ['ਕੁੱਤਾ', 1], ['କୁକୁର', 1], ['کتا', 1]
      ]
    },
    {
      id: 'parks', label: 'Parks & public spaces', department: 'Parks & Horticulture', slaHours: 120,
      keywords: [
        ['park', 0.5], ['fallen tree', 1], ['tree', 0.5], ['garden', 0.5], ['playground', 0.5],
        ['public toilet', 1], ['toilet', 0.5], ['community hall', 0.5], ['पार्क', 0.5], ['చెట్టు', 0.5],
        ['மரம்', 0.5], ['ಮರ', 0.5], ['গাছ', 0.5], ['ਰੁੱਖ', 0.5], ['ଗଛ', 0.5], ['درخت', 0.5]
      ]
    },
    {
      id: 'traffic', label: 'Traffic & signage', department: 'Traffic Engineering', slaHours: 72,
      keywords: [
        ['traffic signal', 1], ['traffic', 1], ['signal', 1], ['zebra crossing', 1],
        ['wrong parking', 1], ['no parking', 0.5], ['road sign', 1], ['traffic police', 0.5],
        ['सिग्नल', 1], ['ट्रैफिक', 1], ['ట్రాఫిక్', 1], ['சிக்னல்', 1], ['ಸಿಗ್ನಲ್', 1],
        ['ট্রাফিক', 1], ['ਟ੍ਰੈਫਿਕ', 1], ['ଟ୍ରାଫିକ', 1], ['سگنل', 1]
      ]
    },
    {
      id: 'health', label: 'Public health', department: 'Public Health & Sanitation', slaHours: 48,
      keywords: [
        ['mosquito', 1], ['mosquitoes', 1], ['stagnant water', 1], ['dengue', 1], ['malaria', 1],
        ['public health', 1], ['dead animal', 1], ['hospital waste', 1], ['fever', 0.5],
        ['मच्छर', 1], ['machhar', 1], ['దోమ', 1], ['கொசு', 1], ['ಸೊಳ್ಳೆ', 1], ['കൊതുക്', 1],
        ['মশা', 1], ['ਮੱਛਰ', 1], ['ମଶା', 1], ['مچھر', 1]
      ]
    },
    {
      id: 'encroachment', label: 'Encroachment', department: 'Town Planning & Enforcement', slaHours: 168,
      keywords: [
        ['encroachment', 1], ['illegal construction', 1], ['footpath occupied', 1],
        ['shop extension', 1], ['vendor', 0.5], ['hawker', 0.5], ['अतिक्रमण', 1],
        ['అతిక్రమణ', 1], ['ஆக்கிரமிப்பு', 1], ['ಅತಿಕ್ರಮಣ', 1], ['দখল', 1], ['ਕਬਜ਼ਾ', 1],
        ['ଅତିକ୍ରମଣ', 1], ['قبضہ', 1]
      ]
    },
    {
      id: 'pollution', label: 'Pollution', department: 'Pollution Control Board (simulated)', slaHours: 96,
      keywords: [
        ['pollution', 1], ['air pollution', 1], ['burning waste', 1], ['loud speaker', 1],
        ['smoke', 0.5], ['noise', 0.5], ['dust', 0.5], ['प्रदूषण', 1], ['pradushan', 1],
        ['కాలుష్యం', 1], ['மாசு', 1], ['ಮಾಲಿನ್ಯ', 1], ['മലിനീകരണം', 1], ['দূষণ', 1],
        ['ਪ੍ਰਦੂਸ਼ਣ', 1], ['ପ୍ରଦୂଷଣ', 1], ['آلودگی', 1]
      ]
    }
  ];

  var URGENCIES = [
    { id: 'low', label: 'Low', hint: 'Can wait for the next scheduled round.' },
    { id: 'medium', label: 'Medium', hint: 'Affects daily life but is not dangerous right now.' },
    { id: 'high', label: 'High', hint: 'A safety or access problem that should be looked at soon.' },
    { id: 'critical', label: 'Critical', hint: 'People may be in immediate danger.' }
  ];

  var MESSAGES = {
    F1: 'No sound detected. Are you still there?',
    F2: 'Interim words are shown live. After you stop, edit anything that was misheard.',
    F3: 'Non-English translation is not available in local mode. Please type or edit the complaint in English above. At least five words of English are required.',
    F4: 'Nothing was captured. Please speak again or type your complaint.',
    F5: "Voice typing isn't supported in this browser. Please type your complaint.",
    F6: 'Voice typing needs a secure page. Please type your complaint instead.',
    F7: 'Microphone permission was denied. You can allow it in your browser settings, or type your complaint.',
    F8: 'No microphone was found. Please type your complaint.',
    F9: 'Speech service is unreachable. Please type your complaint.',
    F10: 'The map could not load. Check your internet connection. You can still type the location.',
    F11: 'This complaint was already submitted. Your existing reference is shown below.',
    F12: 'Your unsent draft was restored from this browser.',
    F13: 'The category is uncertain. Please choose one so it reaches the right department.',
    F14: 'Select an urgency level. Your complaint cannot be submitted until you choose one.',
    F15: 'No matching place was found in India. Try a landmark, or type the location above.',
    F16: 'That point is outside India. Choose a location inside India.',
    F17: 'Your complaint could not be saved in this browser. Please try again.',
    F18: 'This browser is blocking local storage, so drafts cannot be saved. You can still submit during this session.',
    F19: 'Gemini translation was unavailable. Your original words are kept. Please edit the English complaint yourself.',
    F20: 'Add a Gemini API key in Settings to translate your words into English automatically.',
    F21: 'Translating your words with Gemini…'
  };

  var PRIVACY = "Voice typing uses your browser's speech service. CivicVoice does not save audio. Your complaints and profile are stored only in this browser, unencrypted. A place name may be sent to OpenStreetMap Nominatim to center the map. Clear local data in Settings if the device is shared.";
  var SIMULATION = 'Routing is simulated in this prototype. No government system has been contacted.';

  var KEYS = {
    draft: 'cv.draft',
    complaints: 'cv.complaints',
    counter: 'cv.refcounter',
    profile: 'cv.profile',
    settings: 'cv.settings',
    gemini: 'cv.gemini',
    last: 'cv.last'
  };

  var GEMINI_MODEL = 'gemini-2.5-flash';
  var CODE_MIX = /\b(hai|hain|he|ka|ki|ke|kya|nahi|nahi|me|mein|se|pe|par|gadha|gaddha|kachra|pani|batti|sadak|road|wala|wali|chal|raha|rahi|kar|kare|karne|chalana|bhej|bhejna)\b/i;

  var NON_LATIN = /[\u0600-\u06FF\u0750-\u077F\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/;

  /* Mic artwork: a capsule with a comet trail that orbits it. The gradient
     aura behind it stays in CSS; the trail, sparks and rings are drawn here. */
  var ORB_SVG = '<svg class="orb-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="orbAura" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0" stop-color="#c6b8ff" stop-opacity=".5"></stop>' +
    '<stop offset="1" stop-color="#c6b8ff" stop-opacity="0"></stop>' +
    '</radialGradient></defs>' +
    '<circle class="orb-glow" cx="60" cy="51" r="52" fill="url(#orbAura)" opacity="0"></circle>' +
    '<g class="orb-rings" fill="none" stroke="#1d3fbb"></g>' +
    '<g class="orb-trail" fill="none" stroke-linecap="round"></g>' +
    '<g class="orb-sparks"></g>' +
    '<circle class="orb-head" r="2.4" fill="#1d3fbb" opacity="0"></circle>' +
    '<path class="orb-track" fill="none" stroke="none" d="M60 88 A26 26 0 0 1 34 62 V40 A26 26 0 0 1 60 14 A26 26 0 0 1 86 40 V62 A26 26 0 0 1 60 88 Z"></path>' +
    '<rect class="orb-capsule" x="42" y="22" width="36" height="58" rx="18"></rect>' +
    '</svg>';

  /* ------------------------------------------------------------- helpers */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function round6(n) {
    return Math.round(Number(n) * 1e6) / 1e6;
  }

  function formatCoord(n) {
    return Number(n).toFixed(6);
  }

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }

  function localeByCode(code) {
    for (var i = 0; i < LOCALES.length; i++) if (LOCALES[i].code === code) return LOCALES[i];
    return LOCALES[0];
  }

  function langName(code) {
    return localeByCode(code).name;
  }

  function urgencyById(id) {
    for (var i = 0; i < URGENCIES.length; i++) if (URGENCIES[i].id === id) return URGENCIES[i];
    return null;
  }

  function uid() {
    try {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) { /* ignore */ }
    return 'cv-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function composeText(finalText, interimText) {
    var f = String(finalText || '').trim();
    var i = String(interimText || '').trim();
    if (!i) return f;
    if (!f) return i;
    return f + ' ' + i;
  }

  function countLatinWords(text) {
    var tokens = String(text || '').replace(/[^A-Za-z'’-]+/g, ' ').split(/\s+/);
    var n = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i].replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '').replace(/['’-]/g, '');
      if (t.length > 0) n++;
    }
    return n;
  }

  function containsNonLatin(text) {
    return NON_LATIN.test(String(text || ''));
  }

  /* Catches Hindi spoken/typed in Latin script, e.g. "mere road me pothole hai". */
  function looksHindiRomanized(text) {
    return CODE_MIX.test(String(text || ''));
  }

  function geminiLib() {
    if (env.win && env.win.CVGemini) return env.win.CVGemini;
    if (typeof globalThis !== 'undefined' && globalThis.CVGemini) return globalThis.CVGemini;
    return null;
  }

  function englishCheck(text) {
    var s = String(text == null ? '' : text).trim();
    var words = countLatinWords(s);
    var nonLatin = containsNonLatin(s);
    var empty = !s;
    var ok = !empty && !nonLatin && words >= 5;
    return {
      text: s,
      words: words,
      nonLatin: nonLatin,
      empty: empty,
      ok: ok,
      reason: empty ? 'empty' : nonLatin ? 'non-english' : words >= 5 ? 'ok' : 'too-few'
    };
  }

  /* ---------------------------------------------------------- expansion */

  var SHORT_WARNING = 'Add more detail to strengthen this complaint';

  var DETAIL_KEYS = [
    { key: 'location', label: 'Location' },
    { key: 'problemType', label: 'Problem' },
    { key: 'duration', label: 'Duration' },
    { key: 'impact', label: 'Impact' }
  ];

  var PLACE_FILLER = {
    the: 1, a: 1, an: 1, my: 1, our: 1, this: 1, that: 1, it: 1, there: 1, here: 1,
    bus: 1, stop: 1, main: 1, road: 1, street: 1, side: 1, front: 1,
    morning: 1, evening: 1, night: 1
  };

  /* Longest phrases first, so "water pipeline" wins over "pipeline". */
  var PROBLEM_NOUNS = [
    'water pipeline', 'water pipe', 'water supply', 'pipeline', 'pipe', 'pothole',
    'streetlight', 'street light', 'traffic signal', 'bus stop', 'manhole',
    'drainage', 'drain', 'sewage', 'sewer', 'garbage', 'trash', 'waste', 'dustbin',
    'transformer', 'power cut', 'electricity', 'footpath', 'pavement', 'road',
    'street', 'wall', 'building', 'toilet', 'tap', 'pump', 'tree', 'canal', 'lake', 'pond'
  ];

  var THE_NOUNS = {
    drainage: 1, sewage: 1, garbage: 1, trash: 1, waste: 1, electricity: 1,
    'power cut': 1, 'water supply': 1, water: 1
  };

  var STATES = [
    'not working', 'not functioning', 'not collected', 'not cleaned', 'not repaired',
    'not available', 'overflowing', 'blocked', 'choked', 'broken', 'damaged',
    'cracked', 'leaking', 'dirty', 'missing', 'stolen'
  ];

  var REPAIR_STATES = { broken: 1, damaged: 1, cracked: 1, blocked: 1, choked: 1, overflowing: 1, leaking: 1 };

  var DURATION_PATTERNS = [
    /\b(?:for|since|from)\s+((?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a few|few|several)\s+(?:hours?|days?|weeks?|months?|years?))/i,
    /\b((?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|few|several)\s+(?:hours?|days?|weeks?|months?|years?)\s+(?:ago|now|back))/i,
    /\b(yesterday|today|last night|last week|last month|this morning|since morning|since yesterday)\b/i
  ];

  var IMPACT_PATTERNS = [
    /\b(no\s+(?:water|power|electricity|supply|light|lights|access))\b/i,
    /\b(water\s+(?:is\s+)?(?:not\s+reaching|overflowing|leaking|wasted|blocked))\b/i,
    /\b((?:homes|houses|residents|families|children|students|patients|vehicles|traffic|shops|schools?|hospitals?)\s+(?:are|is|have|has|cannot|can't)\b[^.;!?]*)/i,
    /\b(blocking\s+(?:the\s+)?(?:road|traffic|footpath|entrance|street))\b/i,
    /\b(cannot\s+(?:walk|pass|use|reach|open|close|get)[^.;!?]*)/i,
    /\b(accident|injured|injury|injuries)\b/i
  ];

  function findFirst(patterns, text) {
    var s = String(text || '');
    for (var i = 0; i < patterns.length; i++) {
      var m = s.match(patterns[i]);
      if (m) return String(m[1] || m[0]).replace(/\s+/g, ' ').trim();
    }
    return '';
  }

  function findLocation(text) {
    var re = /(?:^|\s)(?:in|at|near|behind|beside|opposite|outside|inside)(?:\s+the)?\s+([A-Za-z][A-Za-z'’-]*)/g;
    var m;
    var named = '';
    var other = '';
    while ((m = re.exec(String(text || ''))) !== null) {
      var word = m[1];
      if (PLACE_FILLER[word.toLowerCase()]) continue;
      if (/^[A-Z]/.test(word)) named = word;
      else other = word;
    }
    return named || other;
  }

  function complaintLocationQuery(text) {
    var matches = String(text || '').match(/\b(?:in|at|near|behind|beside|opposite|outside|inside)\s+(?:the\s+)?[^.;!?]+?(?=\s+\b(?:in|at|near|behind|beside|opposite|outside|inside)\b|[.;!?]|$)/gi);
    if (!matches || !matches.length) return '';
    return matches[matches.length - 1]
      .replace(/^(?:in|at|near|behind|beside|opposite|outside|inside)\s+(?:the\s+)?/i, '')
      .replace(/\b(?:which|that|because|so|is|was|are|were|has|have|had|needs?)\b.*$/i, '')
      .trim();
  }

  function findProblem(text) {
    var t = String(text || '').toLowerCase();
    for (var i = 0; i < PROBLEM_NOUNS.length; i++) {
      if (hasTerm(t, PROBLEM_NOUNS[i])) return PROBLEM_NOUNS[i];
    }
    return '';
  }

  function findState(text) {
    var t = String(text || '').toLowerCase();
    for (var i = 0; i < STATES.length; i++) {
      if (hasTerm(t, STATES[i])) return STATES[i];
    }
    return '';
  }

  function tidied(text) {
    return String(text || '')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/([,;:!?])(?=[^\s])/g, '$1 ')
      .replace(/[.!?]+$/, '')
      .trim();
  }

  function capitaliseFirst(text) {
    var t = String(text || '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function hasFiniteVerb(text) {
    return /\b(is|are|was|were|has|have|had|needs?|requires?|does|do|did|cannot|can't|won't|will|would|should|must)\b/i.test(String(text || ''));
  }

  /* Completes a fragment using only the words the citizen supplied. No place,
     scale, damage, impact or headcount is ever added. */
  function buildSentence(text) {
    var t = tidied(text);
    if (!t) return '';
    if (hasFiniteVerb(t)) return capitaliseFirst(t) + '.';
    var noun = findProblem(t);
    var state = findState(t);
    var place = findLocation(t);
    if (/^no\s+/i.test(t) && noun) {
      return 'There is no ' + noun + (place ? ' in ' + place : '') + '.';
    }
    if (noun && state) {
      var article = THE_NOUNS[noun] ? 'The' : 'A';
      var tail = REPAIR_STATES[state] ? ' and needs inspection and repair' : '';
      return article + ' ' + noun + (place ? ' in ' + place : '') + ' is ' + state + tail + '.';
    }
    return capitaliseFirst(t) + '.';
  }

  function buildDetails(text, answers) {
    var found = {
      location: findLocation(text),
      problemType: findProblem(text),
      duration: findFirst(DURATION_PATTERNS, text),
      impact: findFirst(IMPACT_PATTERNS, text)
    };
    var out = [];
    for (var i = 0; i < DETAIL_KEYS.length; i++) {
      var key = DETAIL_KEYS[i].key;
      var answered = answers && typeof answers === 'object' ? String(answers[key] || '').trim() : '';
      if (answered) out.push({ key: key, label: DETAIL_KEYS[i].label, value: answered, source: 'answered' });
      else if (found[key]) out.push({ key: key, label: DETAIL_KEYS[i].label, value: found[key], source: 'spoken' });
      else out.push({ key: key, label: DETAIL_KEYS[i].label, value: '', source: 'not provided' });
    }
    return out;
  }

  function expandComplaint(input) {
    input = input || {};
    var transcript = String(input.transcript || '').trim();
    var english = String(input.english || '').trim();
    var translator = !!input.translator;
    var base = english || transcript;
    var skipped = '';
    if (!base) skipped = 'empty';
    else if (containsNonLatin(transcript) && !translator) skipped = 'no-translator';
    var expanded = skipped ? english : buildSentence(base);
    var words = countLatinWords(expanded);
    var short = words > 0 && words < 20;
    return {
      transcript: transcript,
      source: base,
      english: expanded,
      skipped: skipped,
      translator: translator,
      words: words,
      short: short,
      warning: short ? SHORT_WARNING : '',
      details: buildDetails(base, input.answers)
    };
  }

  function draftHasContent(draft) {
    if (!draft || typeof draft !== 'object') return false;
    return !!(String(draft.transcript || '').trim() || String(draft.english || '').trim() ||
      draft.categoryId || draft.urgency || draft.typedLocation || draft.pin);
  }

  /* ----------------------------------------------------------- analysis */

  function hasTerm(text, term) {
    var clean = String(term || '').toLowerCase();
    if (/^[a-z][a-z' -]*$/.test(clean)) {
      var re = new RegExp('(^|[^a-z])' + clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)');
      return re.test(text);
    }
    return text.indexOf(clean) !== -1;
  }

  function categorise(text) {
    var raw = String(text || '').toLowerCase();
    var scores = {};
    var hits = [];
    if (raw.trim()) {
      for (var c = 0; c < CATEGORIES.length; c++) {
        var cat = CATEGORIES[c];
        for (var k = 0; k < cat.keywords.length; k++) {
          var term = cat.keywords[k][0];
          var weight = cat.keywords[k][1];
          if (hasTerm(raw, term)) {
            scores[cat.id] = (scores[cat.id] || 0) + weight;
            hits.push({ categoryId: cat.id, term: term, weight: weight });
          }
        }
      }
    }
    var entries = Object.keys(scores).map(function (id) { return { id: id, score: scores[id] }; })
      .sort(function (a, b) { return b.score - a.score; });
    if (!entries.length) {
      return { status: 'none', categoryId: null, candidateId: null, score: 0, hits: hits, top: [] };
    }
    var topScore = entries[0].score;
    var top = entries.filter(function (e) { return Math.abs(e.score - topScore) < 1e-9; });
    if (top.length > 1) {
      return { status: 'tie', categoryId: null, candidateId: null, score: topScore, hits: hits, top: top.map(function (t) { return t.id; }) };
    }
    if (topScore < 1) {
      return { status: 'weak', categoryId: null, candidateId: entries[0].id, score: topScore, hits: hits, top: [entries[0].id] };
    }
    return { status: 'ok', categoryId: entries[0].id, candidateId: entries[0].id, score: topScore, hits: hits, top: [entries[0].id] };
  }

  var URGENCY_RULES = [
    {
      level: 'critical',
      terms: ['live wire', 'electrocution', 'building collapse', 'collapsed', 'fire', 'gas leak', 'drowning', 'child fell', 'children fell'],
      reason: 'Your words suggest someone could be in immediate danger.'
    },
    {
      level: 'high',
      terms: ['accident', 'injured', 'injury', 'open manhole', 'sewage overflow', 'overflowing', 'dog bite', 'stray dog attack', 'dark street', 'no light', 'blocked drain', 'waterlogging', 'hospital', 'school'],
      reason: 'This looks like a safety or access problem that should be looked at soon.'
    },
    {
      level: 'low',
      terms: ['minor', 'cosmetic', 'paint', 'small crack', 'suggestion'],
      reason: 'This sounds minor or cosmetic.'
    }
  ];

  function suggestUrgency(text) {
    var t = String(text || '').toLowerCase();
    for (var i = 0; i < URGENCY_RULES.length; i++) {
      var rule = URGENCY_RULES[i];
      for (var j = 0; j < rule.terms.length; j++) {
        if (hasTerm(t, rule.terms[j])) {
          return {
            level: rule.level,
            reason: rule.reason,
            because: rule.terms[j]
          };
        }
      }
    }
    return {
      level: 'medium',
      reason: 'No immediate danger is mentioned, but it affects everyday life.',
      because: ''
    };
  }

  function analyse(transcript, langCode) {
    var text = String(transcript || '').trim();
    var nonLatin = containsNonLatin(text);
    var category = categorise(text);
    var urgency = suggestUrgency(text);
    return {
      text: text,
      empty: !text,
      nonLatin: nonLatin,
      words: countLatinWords(text),
      englishDraft: !text || nonLatin ? '' : text,
      category: category,
      urgency: urgency,
      language: langCode || 'en-IN'
    };
  }

  function gate(state) {
    var en = englishCheck(state.english);
    var reasons = [];
    var sourceNonLatin = !!(state.englishNonLatin || containsNonLatin(state.transcript));
    if (en.empty) {
      if (sourceNonLatin) reasons.push({ code: 'F3', message: MESSAGES.F3 });
      else reasons.push({ code: 'english-empty', message: 'Add your complaint in English before submitting.' });
    } else if (!en.ok) {
      reasons.push({ code: 'F3', message: MESSAGES.F3 });
    }
    if (!state.categoryId || !categoryById(state.categoryId)) {
      reasons.push({ code: 'category', message: 'Choose a category so it reaches the right department.' });
    }
    if (!state.urgency) {
      reasons.push({ code: 'F14', message: MESSAGES.F14 });
    }
    return {
      canSubmit: reasons.length === 0,
      english: en,
      reasons: reasons,
      messages: reasons.map(function (r) { return r.message; })
    };
  }

  function formatReference(year, n) {
    return 'GRV-' + year + '-' + String(n).padStart(6, '0');
  }

  /* -------------------------------------------------------------- store */

  function createMemoryStorage() {
    var data = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; },
      clear: function () { Object.keys(data).forEach(function (k) { delete data[k]; }); },
      key: function (i) { return Object.keys(data)[i] || null; },
      get length() { return Object.keys(data).length; }
    };
  }

  function createStore(options) {
    options = options || {};
    var backing = options.storage || createMemoryStorage();
    var persistent = !!options.storage;
    var clock = options.now || function () { return new Date(); };

    function readRaw(key) {
      try {
        var raw = backing.getItem(key);
        return raw == null ? null : String(raw);
      } catch (e) {
        return null;
      }
    }

    function readJSON(key, fallback) {
      var raw = readRaw(key);
      if (!raw) return fallback;
      try {
        var val = JSON.parse(raw);
        return val == null ? fallback : val;
      } catch (e) {
        return fallback;
      }
    }

    function writeJSON(key, value) {
      try {
        if (!backing || typeof backing.setItem !== 'function') throw new Error('no storage');
        backing.setItem(key, JSON.stringify(value));
        return { ok: true };
      } catch (e) {
        return { ok: false, code: 'F18', message: MESSAGES.F18, error: e };
      }
    }

    function remove(key) {
      try { if (backing) backing.removeItem(key); } catch (e) { /* ignore */ }
    }

    function getComplaints() {
      var list = readJSON(KEYS.complaints, []);
      return Array.isArray(list) ? list : [];
    }

    function getComplaint(id) {
      var wanted = String(id || '');
      var list = getComplaints();
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === wanted || String(list[i].reference) === wanted) return list[i];
      }
      return null;
    }

    function getLast() {
      var id = readJSON(KEYS.last, null);
      return id ? getComplaint(id) : null;
    }

    function getDraft() {
      var d = readJSON(KEYS.draft, null);
      return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
    }

    function saveDraft(patch) {
      var current = getDraft() || {};
      var next = Object.assign({}, current, patch || {});
      next.updatedAt = clock().toISOString();
      if (!draftHasContent(next)) {
        remove(KEYS.draft);
        return { ok: true, draft: null };
      }
      var w = writeJSON(KEYS.draft, next);
      return { ok: w.ok, draft: next, code: w.code, message: w.message };
    }

    function clearDraft() {
      remove(KEYS.draft);
      return { ok: true };
    }

    function getProfile() {
      var p = readJSON(KEYS.profile, null);
      return p && typeof p === 'object' ? p : {};
    }

    function saveProfile(patch) {
      var next = Object.assign({}, getProfile(), patch || {});
      next.updatedAt = clock().toISOString();
      return writeJSON(KEYS.profile, next);
    }

    function getSettings() {
      var s = readJSON(KEYS.settings, null);
      return s && typeof s === 'object' ? s : { readAloud: true };
    }

    function saveSettings(patch) {
      var next = Object.assign({ readAloud: true }, getSettings(), patch || {});
      return writeJSON(KEYS.settings, next);
    }

    function getGemini() {
      var g = readJSON(KEYS.gemini, null);
      return g && typeof g === 'object' ? g : {};
    }

    function saveGemini(patch) {
      var next = Object.assign(getGemini(), patch || {});
      return writeJSON(KEYS.gemini, next);
    }

    function getCounter() {
      var c = readJSON(KEYS.counter, null);
      if (c && typeof c === 'object' && Number.isInteger(c.n) && Number.isInteger(c.year)) return c;
      return null;
    }

    function nextReference() {
      var list = getComplaints();
      var used = {};
      list.forEach(function (c) { if (c && c.reference) used[c.reference] = true; });
      var today = clock();
      var year = today.getFullYear();
      var counter = getCounter();
      var n = counter && counter.year === year ? counter.n : 0;
      var reference = '';
      do {
        n += 1;
        if (n > 999999) {
          return { ok: false, code: 'F17', message: MESSAGES.F17 };
        }
        reference = formatReference(year, n);
      } while (used[reference]);
      var w = writeJSON(KEYS.counter, { year: year, n: n });
      if (!w.ok) return { ok: false, code: w.code || 'F17', message: w.message || MESSAGES.F17 };
      return { ok: true, reference: reference, year: year, n: n };
    }

    function createComplaint(input) {
      input = input || {};
      var list = getComplaints();
      var key = String(input.idempotencyKey || '');
      if (key) {
        for (var i = 0; i < list.length; i++) {
          if (String(list[i].idempotencyKey || '') === key) {
            return { ok: true, duplicate: true, complaint: list[i] };
          }
        }
      }
      var cat = categoryById(input.categoryId);
      if (!cat) return { ok: false, code: 'category', message: 'Choose a category so it reaches the right department.' };
      var urg = urgencyById(input.urgency);
      if (!urg) return { ok: false, code: 'F14', message: MESSAGES.F14 };
      var ref = nextReference();
      if (!ref.ok) return ref;
      var created = input.createdAt || clock().toISOString();
      var location = null;
      if (input.location && isFinite(input.location.lat) && isFinite(input.location.lng)) {
        location = { lat: round6(input.location.lat), lng: round6(input.location.lng) };
      }
      var record = {
        id: ref.reference,
        reference: ref.reference,
        createdAt: created,
        language: input.language || 'en-IN',
        transcript: String(input.transcript || ''),
        english: String(input.english || '').trim(),
        category: {
          id: cat.id,
          label: cat.label,
          department: cat.department,
          slaHours: cat.slaHours,
          simulated: true
        },
        urgency: urg.id,
        urgencyReason: String(input.urgencyReason || urg.hint),
        location: location,
        locationVerified: !!(location && input.locationVerified),
        location_source: location && input.locationVerified ? (input.locationSource === 'gps' ? 'gps' : 'map') : '',
        locationLabel: String(input.locationLabel || '').trim(),
        status: 'submitted',
        statusLabel: 'Submitted (simulated)',
        history: [{
          status: 'submitted',
          at: created,
          note: 'Recorded in this browser. Department routing is simulated.'
        }],
        simulated: true,
        idempotencyKey: key
      };
      list.push(record);
      var w = writeJSON(KEYS.complaints, list);
      if (!w.ok) return { ok: false, code: 'F17', message: MESSAGES.F17 };
      writeJSON(KEYS.last, record.id);
      return { ok: true, duplicate: false, complaint: record };
    }

    function clearAll() {
      [KEYS.draft, KEYS.complaints, KEYS.counter, KEYS.profile, KEYS.settings, KEYS.gemini, KEYS.last].forEach(remove);
      return { ok: true };
    }

    function sizeBytes() {
      var total = 0;
      [KEYS.complaints, KEYS.draft, KEYS.counter, KEYS.profile, KEYS.settings, KEYS.gemini].forEach(function (k) {
        var raw = readRaw(k);
        if (raw) total += raw.length;
      });
      return total;
    }

    return {
      persistent: persistent,
      getComplaints: getComplaints,
      getComplaint: getComplaint,
      getComplaintCount: function () { return getComplaints().length; },
      getLast: getLast,
      getDraft: getDraft,
      saveDraft: saveDraft,
      clearDraft: clearDraft,
      getProfile: getProfile,
      saveProfile: saveProfile,
      getSettings: getSettings,
      saveSettings: saveSettings,
      getGemini: getGemini,
      saveGemini: saveGemini,
      nextReference: nextReference,
      createComplaint: createComplaint,
      clearAll: clearAll,
      sizeBytes: sizeBytes
    };
  }

  /* ------------------------------------------------------- silence + mic */

  function createSilenceDetector(opts) {
    opts = opts || {};
    var threshold = typeof opts.threshold === 'number' ? opts.threshold : 0.04;
    var ms = typeof opts.ms === 'number' ? opts.ms : 5000;
    var quietSince = null;
    var alerted = false;
    return {
      sample: function (level, at) {
        var lv = typeof level === 'number' && isFinite(level) ? level : 1;
        var t = typeof at === 'number' ? at : Date.now();
        if (lv >= threshold) {
          quietSince = null;
          alerted = false;
          return false;
        }
        if (quietSince === null) quietSince = t;
        if (!alerted && t - quietSince >= ms) {
          alerted = true;
          return true;
        }
        return false;
      },
      reset: function () { quietSince = null; alerted = false; },
      quietFor: function (at) { return quietSince === null ? 0 : (at || Date.now()) - quietSince; }
    };
  }

  function createMicMonitor(win) {
    var stream = null;
    var ctx = null;
    var analyser = null;
    var data = null;
    var raf = null;
    var stopped = true;

    function stop() {
      stopped = true;
      try { if (raf && win.cancelAnimationFrame) win.cancelAnimationFrame(raf); } catch (e) { /* ignore */ }
      raf = null;
      if (stream) {
        try { stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } }); } catch (e) { /* ignore */ }
        stream = null;
      }
      if (ctx) {
        try { ctx.close(); } catch (e) { /* ignore */ }
        ctx = null;
      }
      analyser = null;
      data = null;
    }

    return {
      start: function (onLevel) {
        var nav = win.navigator || {};
        if (!nav.mediaDevices || typeof nav.mediaDevices.getUserMedia !== 'function') {
          return Promise.resolve(false);
        }
        stopped = false;
        return nav.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          if (stopped) {
            try { s.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* ignore */ }
            return false;
          }
          stream = s;
          var AC = win.AudioContext || win.webkitAudioContext;
          if (!AC) return true;
          ctx = new AC();
          var src = ctx.createMediaStreamSource(s);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          src.connect(analyser);
          data = new Float32Array(analyser.fftSize);
          function tick() {
            if (stopped) return;
            try {
              if (analyser.getFloatTimeDomainData) analyser.getFloatTimeDomainData(data);
              var sum = 0;
              for (var i = 0; i < data.length; i++) sum += data[i] * data[i];
              onLevel(Math.sqrt(sum / data.length));
            } catch (e) { /* ignore */ }
            raf = win.requestAnimationFrame ? win.requestAnimationFrame(tick) : win.setTimeout(tick, 120);
          }
          tick();
          return true;
        }).catch(function () {
          return false;
        });
      },
      stop: stop
    };
  }

  /* ---------------------------------------------------------- orb artwork */

  function createOrbArt(win, doc) {
    doc = doc || (win && win.document) || null;
    var reduce = false;
    try { reduce = !!(win && win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { reduce = false; }

    var NS = 'http://www.w3.org/2000/svg';
    var TAIL = 26;
    var SPARK_N = 16;
    var CENTRE = { x: 60, y: 51 };
    var N = 320;
    var root = null;
    var track = null;
    var capsule = null;
    var glow = null;
    var head = null;
    var trailG = null;
    var ringsG = null;
    var sparksG = null;
    var trail = [];
    var sparks = [];
    var rings = [];
    var TOTAL = 0;
    var PX = [];
    var PY = [];
    var raf = 0;
    var last = 0;
    var t = 0;
    var pos = 0;
    var speed = 0;
    var act = 0;
    var lvl = 0;
    var pulse = 0;
    var lastRing = -10;
    var level = 0;
    var poll = 0;

    function clamp(v, a, b) {
      a = a === undefined ? 0 : a;
      b = b === undefined ? 1 : b;
      return Math.min(b, Math.max(a, v));
    }

    function mod(v, m) { return ((v % m) + m) % m; }

    function make(name) {
      return doc && doc.createElementNS ? doc.createElementNS(NS, name) : null;
    }

    function sample() {
      TOTAL = 0;
      PX = [];
      PY = [];
      if (!track || typeof track.getTotalLength !== 'function' || typeof track.getPointAtLength !== 'function') return;
      try {
        TOTAL = track.getTotalLength() || 0;
        if (!TOTAL) return;
        for (var i = 0; i < N; i += 1) {
          var p = track.getPointAtLength((i / N) * TOTAL);
          PX.push(p.x);
          PY.push(p.y);
        }
      } catch (e) {
        TOTAL = 0;
        PX = [];
        PY = [];
      }
    }

    function pt(d) {
      if (!TOTAL || !PX.length) return CENTRE;
      var idx = (mod(d, TOTAL) / TOTAL) * N;
      var i = Math.floor(idx) % N;
      var j = (i + 1) % N;
      var f = idx - Math.floor(idx);
      return { x: PX[i] + (PX[j] - PX[i]) * f, y: PY[i] + (PY[j] - PY[i]) * f };
    }

    function hex(h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); }

    function build() {
      trail = [];
      sparks = [];
      rings = [];
      if (!root || typeof root.querySelector !== 'function') return;
      trailG = root.querySelector('.orb-trail');
      sparksG = root.querySelector('.orb-sparks');
      ringsG = root.querySelector('.orb-rings');
      capsule = root.querySelector('.orb-capsule');
      glow = root.querySelector('.orb-glow');
      head = root.querySelector('.orb-head');
      if (!trailG || !sparksG || !ringsG) return;

      var C0 = hex('#1d3fbb');
      var C1 = hex('#c6b8ff');
      for (var i = 0; i < TAIL; i += 1) {
        var k = i / TAIL;
        var rgb = C0.map(function (c, n) { return Math.round(c + (C1[n] - c) * k); });
        var seg = make('path');
        if (!seg) return;
        seg.setAttribute('stroke', 'rgb(' + rgb.join(',') + ')');
        seg.setAttribute('stroke-width', (5.2 * (1 - k) + 0.5).toFixed(2));
        seg.setAttribute('opacity', '0');
        trailG.appendChild(seg);
        trail.push(seg);
      }
      for (var s = 0; s < SPARK_N; s += 1) {
        var dot = make('circle');
        if (!dot) return;
        dot.setAttribute('r', '1.3');
        dot.setAttribute('fill', '#1d3fbb');
        dot.setAttribute('opacity', '0');
        sparksG.appendChild(dot);
        sparks.push({ el: dot, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1 });
      }
      for (var r = 0; r < 3; r += 1) {
        var rect = make('rect');
        if (!rect) return;
        rect.setAttribute('fill', 'none');
        rect.setAttribute('stroke', '#1d3fbb');
        rect.setAttribute('stroke-width', '1.1');
        rect.setAttribute('opacity', '0');
        ringsG.appendChild(rect);
        rings.push({ el: rect, born: -10 });
      }
    }

    function drawTrail() {
      if (!trail.length) return;
      var len = TOTAL * 0.2 * (0.7 + lvl * 0.9);
      var step = len / TAIL;
      for (var i = 0; i < TAIL; i += 1) {
        var k = i / TAIL;
        var a = pt(pos - i * step);
        var b = pt(pos - (i + 1) * step);
        trail[i].setAttribute('d', 'M' + a.x.toFixed(2) + ' ' + a.y.toFixed(2) + ' L' + b.x.toFixed(2) + ' ' + b.y.toFixed(2));
        trail[i].setAttribute('opacity', (act * Math.pow(1 - k, 1.6) * (0.25 + lvl * 0.75)).toFixed(3));
      }
      var h = pt(pos);
      if (head) {
        head.setAttribute('cx', h.x.toFixed(2));
        head.setAttribute('cy', h.y.toFixed(2));
        head.setAttribute('r', (2.2 + lvl * 1.8).toFixed(2));
        head.setAttribute('opacity', (act * (0.55 + lvl * 0.45)).toFixed(3));
      }
    }

    function drawSparks(dt, listening) {
      if (!sparks.length || reduce) return;
      var h = pt(pos);
      for (var i = 0; i < sparks.length; i += 1) {
        var s = sparks[i];
        if (s.life <= 0) {
          if (listening && lvl > 0.22 && Math.random() < dt * (3 + lvl * 10)) {
            var dx = h.x - CENTRE.x;
            var dy = h.y - CENTRE.y;
            var d = Math.sqrt(dx * dx + dy * dy) || 1;
            var sp = 6 + lvl * 12;
            s.x = h.x;
            s.y = h.y;
            s.vx = (dx / d) * sp + (Math.random() - 0.5) * 4;
            s.vy = (dy / d) * sp + (Math.random() - 0.5) * 4;
            s.life = s.max = 0.7 + Math.random() * 0.5;
          } else {
            s.el.setAttribute('opacity', '0');
            continue;
          }
        }
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.98;
        s.vy *= 0.98;
        s.el.setAttribute('cx', s.x.toFixed(2));
        s.el.setAttribute('cy', s.y.toFixed(2));
        s.el.setAttribute('opacity', ((s.life / s.max) * 0.8).toFixed(3));
      }
    }

    function drawRings(listening) {
      if (!rings.length || reduce) return;
      if (listening && pulse > 0.8 && t - lastRing > 0.5) {
        var free = rings[0];
        for (var i = 0; i < rings.length; i += 1) {
          if (t - rings[i].born > 1.5) { free = rings[i]; break; }
        }
        free.born = t;
        lastRing = t;
      }
      for (var r = 0; r < rings.length; r += 1) {
        var ring = rings[r];
        var age = t - ring.born;
        if (age < 0 || age > 1.5) { ring.el.setAttribute('opacity', '0'); continue; }
        var p = age / 1.5;
        var grow = (1 - Math.pow(1 - p, 3)) * (6 + lvl * 4);
        ring.el.setAttribute('x', (42 - grow).toFixed(2));
        ring.el.setAttribute('y', (22 - grow).toFixed(2));
        ring.el.setAttribute('width', (36 + grow * 2).toFixed(2));
        ring.el.setAttribute('height', (58 + grow * 2).toFixed(2));
        ring.el.setAttribute('rx', (18 + grow).toFixed(2));
        ring.el.setAttribute('opacity', ((1 - p) * 0.35 * act).toFixed(3));
      }
    }

    function frame(now) {
      raf = 0;
      if (!root) return;
      var listening = !!(root.classList && root.classList.contains('is-listening'));
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;

      lvl += (level - lvl) * Math.min(1, dt * (level > lvl ? 20 : 7));
      pulse += ((lvl > 0.6 ? 1 : 0) - pulse) * Math.min(1, dt * 12);
      act += ((listening ? 1 : 0) - act) * Math.min(1, dt * (listening ? 4 : 6));

      var wanted = listening && !reduce ? 24 + 150 * lvl : 0;
      speed += (wanted - speed) * Math.min(1, dt * 3);
      pos += speed * dt;
      if (!listening && TOTAL && speed < 2) {
        var rest = Math.round(pos / TOTAL) * TOTAL;
        pos += (rest - pos) * Math.min(1, dt * 5);
      }

      if (glow) glow.setAttribute('opacity', (act * (0.4 + lvl * 0.6)).toFixed(3));
      if (capsule && !reduce) {
        var breath = Math.sin(t * 1.4) * 0.006 * (1 - act);
        var sx = 1 + lvl * 0.05 + pulse * 0.02 + breath;
        var sy = 1 + lvl * 0.08 + pulse * 0.03 + breath;
        capsule.setAttribute('transform', 'translate(60 51) scale(' + sx.toFixed(4) + ' ' + sy.toFixed(4) + ') translate(-60 -51)');
      }
      drawTrail();
      drawSparks(dt, listening);
      drawRings(listening);

      if (!listening && act < 0.004 && speed < 0.5) { raf = 0; armPoll(); return; }
      raf = win.requestAnimationFrame
        ? win.requestAnimationFrame(frame)
        : win.setTimeout(function () { frame(Date.now()); }, 60);
      if (raf && typeof raf.unref === 'function') raf.unref();
    }

    function start() {
      if (raf || !root) return;
      last = win.performance && win.performance.now ? win.performance.now() : Date.now();
      raf = win.requestAnimationFrame
        ? win.requestAnimationFrame(frame)
        : win.setTimeout(function () { frame(Date.now()); }, 60);
      if (raf && typeof raf.unref === 'function') raf.unref();
    }

    function stop() {
      if (raf) {
        try {
          if (win.cancelAnimationFrame) win.cancelAnimationFrame(raf);
          else win.clearTimeout(raf);
        } catch (e) { /* ignore */ }
      }
      raf = 0;
      if (poll) { try { win.clearTimeout(poll); } catch (e) { /* ignore */ } }
      poll = 0;
    }

    /* The idle loop stops to save frames; this light poll notices when
       listening starts again without re-rendering the view. */
    function armPoll() {
      if (poll || !root) return;
      poll = win.setTimeout(function () {
        poll = 0;
        if (!root) return;
        if (root.classList && root.classList.contains('is-listening')) { start(); return; }
        armPoll();
      }, 350);
      if (poll && typeof poll.unref === 'function') poll.unref();
    }

    function sync() {
      var orb = doc && doc.getElementById ? doc.getElementById('orb') : null;
      if (!orb) { stop(); root = null; return; }
      if (orb === root) { start(); return; }
      stop();
      root = orb;
      track = typeof orb.querySelector === 'function' ? orb.querySelector('.orb-track') : null;
      build();
      sample();
      act = 0;
      lvl = 0;
      pulse = 0;
      speed = 0;
      pos = 0;
      t = 0;
      lastRing = -10;
      drawTrail();
      if (glow) glow.setAttribute('opacity', '0');
      start();
    }

    function setLevel(rms) {
      var v = typeof rms === 'number' && isFinite(rms) ? rms : 0;
      var db = 20 * Math.log10(v + 1e-6);
      level = clamp((db + 52) / 40);
    }

    return { sync: sync, setLevel: setLevel, stop: stop, reduced: reduce };
  }

  /* ------------------------------------------------------------- voice */

  function createVoice(opts) {
    opts = opts || {};
    var win = opts.window || (typeof window !== 'undefined' ? window : globalThis);
    var now = opts.now || function () { return Date.now(); };
    var SR = win.SpeechRecognition || win.webkitSpeechRecognition || null;
    var monitorFactory = opts.monitorFactory || function (w) { return createMicMonitor(w); };
    var listeners = [];
    var rec = null;
    var want = false;
    var lang = opts.lang || 'en-IN';
    var networkRetries = 0;
    var retryTimer = null;
    var restartTimer = null;
    var monitor = null;
    var ignoreEnd = false;
    var detector = createSilenceDetector({ threshold: 0.04, ms: 5000, now: now });
    var onLevel = typeof opts.onLevel === 'function' ? opts.onLevel : null;
    var state = { status: 'idle', interim: '', final: '', message: '', code: null, listening: false };

    function snapshot() {
      return {
        status: state.status,
        interim: state.interim,
        final: state.final,
        message: state.message,
        code: state.code,
        listening: state.listening
      };
    }

    function emit(patch) {
      Object.keys(patch || {}).forEach(function (k) { state[k] = patch[k]; });
      var snap = snapshot();
      listeners.slice().forEach(function (fn) {
        try { fn(snap); } catch (e) { /* ignore */ }
      });
      return snap;
    }

    function clearTimers() {
      try { if (retryTimer) win.clearTimeout(retryTimer); } catch (e) { /* ignore */ }
      try { if (restartTimer) win.clearTimeout(restartTimer); } catch (e) { /* ignore */ }
      retryTimer = null;
      restartTimer = null;
    }

    function stopMonitor() {
      if (monitor) {
        try { monitor.stop(); } catch (e) { /* ignore */ }
        monitor = null;
      }
      if (onLevel) { try { onLevel(0); } catch (e) { /* ignore */ } }
    }

    function startMonitor() {
      if (monitor) return;
      try {
        monitor = monitorFactory(win);
        if (!monitor || typeof monitor.start !== 'function') { monitor = null; return; }
        var p = monitor.start(function (level) {
          if (onLevel) { try { onLevel(level); } catch (e) { /* ignore */ } }
          if (!want) return;
          if (detector.sample(level, now()) && want) {
            emit({ message: MESSAGES.F1, code: 'F1' });
          }
        });
        if (p && typeof p.catch === 'function') p.catch(function () { /* ignore */ });
      } catch (e) {
        monitor = null;
      }
    }

    function insecure() {
      if (win.isSecureContext === false) return true;
      try {
        var loc = win.location;
        if (loc && loc.protocol === 'http:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname)) return true;
      } catch (e) { /* ignore */ }
      return false;
    }

    function fail(code, message) {
      want = false;
      clearTimers();
      stopMonitor();
      ignoreEnd = true;
      if (rec) {
        try { rec.abort(); } catch (e) { /* ignore */ }
      }
      rec = null;
      emit({ status: 'error', listening: false, message: message || MESSAGES[code] || MESSAGES.F9, code: code, interim: '' });
      return false;
    }

    function begin() {
      clearTimers();
      try {
        rec = new SR();
      } catch (e) {
        return fail('F5');
      }
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = function () {
        if (!want) return;
        detector.reset();
        emit({ status: 'listening', listening: true, message: '', code: null, interim: '' });
        startMonitor();
      };

      rec.onresult = function (event) {
        if (!want) return;
        var results = event && event.results ? event.results : [];
        var startIdx = event && typeof event.resultIndex === 'number' ? event.resultIndex : 0;
        var finalAdd = '';
        var interim = '';
        for (var i = startIdx; i < results.length; i++) {
          var result = results[i];
          var alt = result && result[0] ? result[0].transcript : '';
          if (!alt) continue;
          if (result.isFinal) finalAdd += (finalAdd ? ' ' : '') + String(alt).trim();
          else interim += (interim ? ' ' : '') + String(alt).trim();
        }
        if (finalAdd) {
          state.final = composeText(state.final, finalAdd);
          networkRetries = 0;
          detector.reset();
        }
        emit({ status: 'listening', listening: true, interim: interim, message: '', code: null });
      };

      rec.onerror = function (event) {
        var err = event && event.error ? String(event.error) : '';
        if (err === 'aborted') return;
        if (err === 'network') {
          if (networkRetries < 2) {
            networkRetries += 1;
            stopMonitor();
            ignoreEnd = true;
            if (rec) { try { rec.abort(); } catch (e) { /* ignore */ } }
            rec = null;
            clearTimers();
            retryTimer = win.setTimeout(function () { if (want) begin(); }, 280);
            return;
          }
          fail('F9');
          return;
        }
        if (err === 'not-allowed' || err === 'service-not-allowed') { fail('F7'); return; }
        if (err === 'audio-capture') { fail('F8'); return; }
        if (err === 'no-speech') {
          emit({ message: "Didn't catch that. Still listening." });
          return;
        }
        if (err === 'language-not-supported') { fail('F5'); return; }
        fail('F5');
      };

      rec.onend = function () {
        if (ignoreEnd) {
          ignoreEnd = false;
          return;
        }
        if (!want) {
          stopMonitor();
          emit({ status: state.final ? 'stopped' : 'idle', listening: false, interim: '' });
          return;
        }
        clearTimers();
        retryTimer = win.setTimeout(function () {
          if (!want) return;
          begin();
        }, 260);
      };

      emit({ status: 'starting', listening: true, message: '', code: null });
      try {
        rec.start();
      } catch (e) {
        return fail('F5');
      }
      return true;
    }

    function start(nextLang, seedText) {
      if (nextLang) lang = nextLang;
      if (!SR) return fail('F5');
      if (insecure()) return fail('F6');
      clearTimers();
      want = true;
      networkRetries = 0;
      detector.reset();
      state.final = typeof seedText === 'string' ? seedText : '';
      state.interim = '';
      state.message = '';
      state.code = null;
      begin();
      if (typeof SR === 'function' || (SR && SR.prototype)) {
        // begin already emitted starting or an error.
      }
      return snapshot();
    }

    function stop() {
      want = false;
      clearTimers();
      stopMonitor();
      var remaining = composeText(state.final, state.interim);
      if (remaining) state.final = remaining;
      state.interim = '';
      if (rec) {
        try { rec.stop(); } catch (e) {
          try { rec.abort(); } catch (e2) { /* ignore */ }
        }
      }
      rec = null;
      emit({ status: state.final ? 'stopped' : 'idle', listening: false, interim: '', message: '' });
      return snapshot();
    }

    function destroy() {
      stop();
      listeners = [];
    }

    return {
      start: start,
      stop: stop,
      destroy: destroy,
      getState: snapshot,
      on: function (fn) {
        if (typeof fn !== 'function') return function () {};
        listeners.push(fn);
        return function () {
          listeners = listeners.filter(function (f) { return f !== fn; });
        };
      },
      setLang: function (code) { lang = code || lang; },
      supported: !!SR
    };
  }

  /* -------------------------------------------------------------- state */

  function makeState(patch) {
    var base = {
      lang: 'en-IN',
      transcript: '',
      english: '',
      categoryId: '',
      categoryStatus: 'none',
      categoryCandidate: null,
      categoryScore: 0,
      categoryManuallySelected: false,
      urgency: '',
      urgencySuggestion: {
        level: 'medium',
        reason: 'No immediate danger is mentioned, but it affects everyday life.',
        because: ''
      },
      typedLocation: '',
      pin: null,
      mapMessage: '',
      placeResults: [],
      englishNonLatin: false,
      voice: { status: 'idle', interim: '', final: '', message: '', code: null, listening: false },
      draft: null,
      needsResume: false,
      complaintCount: 0,
      storageBlocked: false,
      readAloud: true,
      emptyAfterStop: false,
      typedMode: false,
      idempotencyKey: '',
      notice: '',
      submitError: '',
      complaint: null,
      duplicate: false,
      analyzing: false,
      expansion: null,
      geminiKey: '',
      geminiModel: GEMINI_MODEL,
      hasGeminiKey: false,
      geminiEnabled: false,
      geminiTranslated: false,
      translating: false,
      translationMessage: ''
    };
    if (patch) Object.keys(patch).forEach(function (k) { base[k] = patch[k]; });
    return base;
  }

  /* -------------------------------------------------------------- views */

  function voiceNotice(state) {
    var v = state.voice || {};
    if (!v.message) return '';
    var extra = v.code === 'F1' ? '<p class="banner-sub">We are still listening. Keep speaking, or type instead.</p>' : '';
    return '<div class="banner banner--warn" role="alert" id="voiceNotice"><p>' + esc(v.message) + '</p>' +
      (v.code === 'F1' ? '<p class="banner-sub">We are still listening. Keep speaking, or type instead.</p>' : '') +
      '<button type="button" class="btn btn--quiet btn--sm" data-action="type">Type instead</button>' +
      (extra || '') + '</div>';
  }

  function orbHtml(state) {
    var v = state.voice || {};
    var listening = v.status === 'listening' || v.status === 'starting';
    var label = listening ? 'Listening... Tap to stop' : 'Tap to speak';
    return '<div class="orb-stage">' +
      '<button type="button" class="orb' + (listening ? ' is-listening' : '') + '" id="orb" data-action="orb" aria-pressed="' + (listening ? 'true' : 'false') + '" aria-label="' + esc(label) + '">' +
      '<span class="orb-pulse" aria-hidden="true"></span>' +
      ORB_SVG +
      '</button>' +
      '<p class="orb-label" id="orbLabel">' + esc(label) + '</p>' +
      '<p class="orb-hint">' + (listening ? 'Speak naturally. Background noise is okay.' : 'Take your time. Tap to stop whenever you like.') + '</p>' +
      '</div>';
  }

  function resumeCard(state) {
    if (!state.needsResume || !state.draft) return '';
    var d = state.draft;
    var preview = String(d.english || d.transcript || '').trim();
    if (preview.length > 90) preview = preview.slice(0, 90) + '…';
    return '<section class="card card--warm" aria-labelledby="resumeTitle">' +
      '<p class="eyebrow">Unsent draft</p>' +
      '<h2 class="h3" id="resumeTitle">Pick up where you left off</h2>' +
      '<p class="muted">' + esc(MESSAGES.F12) + '</p>' +
      (preview ? '<p class="draft-preview">' + esc(preview) + '</p>' : '') +
      '<div class="row">' +
      '<button type="button" class="btn btn--primary btn--sm" data-action="resume">Resume draft</button>' +
      '<button type="button" class="btn btn--quiet btn--sm" data-action="discard-draft">Discard</button>' +
      '</div></section>';
  }

  function settingsCard(state) {
    var n = state.complaintCount;
    return '<section class="card" id="settings" aria-labelledby="settingsTitle">' +
      '<div class="spread"><h2 class="h3" id="settingsTitle">Settings</h2><span class="tag tag--warm">Local only</span></div>' +
      '<p class="muted">' + n + ' complaint' + (n === 1 ? '' : 's') + ' stored in this browser. ' +
      (state.hasGeminiKey ? 'Your words are sent to Google Gemini to make the English draft.' : 'Nothing is uploaded.') + '</p>' +
      '<div class="gemini-field">' +
      '<label class="field-label" for="gemini-key">Gemini API key (local prototype)</label>' +
      '<input id="gemini-key" class="input" type="password" data-input="gemini-key" autocomplete="off" ' +
      'placeholder="' + (state.hasGeminiKey ? 'Saved — paste to replace' : 'Paste your Gemini API key') + '" />' +
      '<p class="hint">' + (state.hasGeminiKey ? 'Key saved in this browser. ' : '') +
      'Used only to translate your words into English. For production, use a server proxy so the key is never in the page.</p>' +
      (state.hasGeminiKey ? '<button type="button" class="btn btn--quiet btn--sm" data-action="remove-gemini-key">Remove key</button>' : '') +
      '</div>' +
      '<div class="settings-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" data-action="toggle-read" aria-pressed="' + (state.readAloud ? 'true' : 'false') + '">Read references aloud: ' + (state.readAloud ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="btn btn--quiet btn--sm btn--danger" data-action="clear-data">Clear local data</button>' +
      '</div>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function viewHome(state) {
    var options = LOCALES.map(function (l) {
      return '<option value="' + l.code + '"' + (l.code === state.lang ? ' selected' : '') + '>' + esc(l.native) + ' · ' + esc(l.name) + '</option>';
    }).join('');
    return '<section class="screen screen--home">' +
      '<header class="screen-head">' +
      '<p class="eyebrow">Civic complaints · India</p>' +
      '<h1 class="display">What would you like to report today?</h1>' +
      '<p class="lede">Speak in your language. Review an English complaint, pin the spot if you can, then submit.</p>' +
      '</header>' +
      '<div class="lang-field">' +
      '<label class="field-label" for="lang">Speech language</label>' +
      '<select id="lang" class="select" data-change="lang" aria-describedby="langHint">' + options + '</select>' +
      '<p class="hint" id="langHint">12 Indian languages. Typing always works.</p>' +
      '</div>' +
      (state.notice ? '<p class="banner banner--ok" role="status">' + esc(state.notice) + '</p>' : '') +
      resumeCard(state) +
      (state.storageBlocked ? '<p class="banner banner--warn" role="status">' + esc(MESSAGES.F18) + '</p>' : '') +
      voiceNotice(state) +
      orbHtml(state) +
      '<div class="home-cta"><button type="button" class="btn btn--ghost" data-action="type">Type instead</button></div>' +
      settingsCard(state) +
      '<p class="footnote">Simulated routing · No government system is connected · P0 prototype</p>' +
      '</section>';
  }

  function voiceStatusText(state) {
    var v = state.voice || {};
    if (v.status === 'listening') return 'Listening... Tap to stop';
    if (v.status === 'starting') return 'Starting the microphone…';
    if (v.status === 'error') return 'Voice typing stopped';
    if (v.status === 'stopped') return 'Stopped — edit anything that was misheard';
    return state.transcript ? 'Paused — your words are below' : 'Ready when you are';
  }

  function viewListen(state) {
    var v = state.voice || {};
    var listening = v.status === 'listening' || v.status === 'starting';
    var transcript = state.transcript || '';
    var showEmpty = state.emptyAfterStop && !transcript.trim();
    return '<section class="screen screen--listen">' +
      '<div class="view-top"><button type="button" class="back" data-action="home">← Home</button><span class="tag tag--warm">' + esc(langName(state.lang)) + '</span></div>' +
      '<header class="screen-head screen-head--tight">' +
      '<h1 class="display display--sm">Tell us what is wrong</h1>' +
      '<p class="lede">Describe the problem and where it is. Mixed languages are fine.</p>' +
      '</header>' +
      orbHtml(state) +
      '<p class="listen-status" id="listenStatus" role="status" aria-live="polite"><span class="live-dot' + (listening ? ' is-live' : '') + '" aria-hidden="true"></span><span id="listenStatusText">' + esc(voiceStatusText(state)) + '</span></p>' +
      voiceNotice(state) +
      (showEmpty ? '<p class="banner banner--warn" role="alert" id="emptyNotice">' + esc(MESSAGES.F4) + '</p>' : '') +
      '<div class="field">' +
      '<div class="spread"><label class="field-label" for="transcript">Your words</label><span class="hint" id="wordHint">' + (listening ? 'Live' : 'Editable') + '</span></div>' +
      '<textarea id="transcript" class="textarea" data-input="transcript" ' + (listening ? 'readonly aria-readonly="true" ' : '') + 'placeholder="Your words will appear here. You can also type.">' + esc(transcript) + '</textarea>' +
      '<p class="interim" id="interim" aria-live="polite">' + esc(v.interim || '') + '</p>' +
      '<p class="hint">' + (listening ? 'Words appear as you speak. Tap stop, then fix anything that was misheard.' : 'Fix anything that was misheard, or simply type. At least one line is needed.') + '</p>' +
      '</div>' +
      '<div class="actions">' +
      (listening ? '<button type="button" class="btn btn--primary btn--block" data-action="stop">Stop listening</button>' :
        '<button type="button" class="btn btn--ghost" data-action="again">Start listening</button>') +
      (!listening ? '<button type="button" class="btn btn--primary btn--block" data-action="prepare"' + (transcript.trim() ? '' : ' disabled') + '>Prepare complaint</button>' : '') +
      (!listening ? '<button type="button" class="btn btn--quiet" data-action="type">Type instead</button>' : '') +
      (transcript.trim() ? '<button type="button" class="btn btn--quiet" data-action="clear-transcript">Clear words</button>' : '') +
      '</div>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function prepStepDetail(state, index) {
    var a = state.analysis;
    if (!a) return '';
    if (index === 0) return a.words + ' word' + (a.words === 1 ? '' : 's') + ' captured.';
    if (index === 1) {
      if (state.translationMessage) return state.translationMessage;
      return a.nonLatin ? 'Non-English text found. You will write the English complaint yourself.' : 'English draft prepared from your words.';
    }
    if (index === 2) {
      if (a.category.status === 'ok') {
        var cat = categoryById(a.category.categoryId);
        return cat ? cat.label + ' → ' + cat.department : 'Category suggested.';
      }
      return 'Category is uncertain. You will choose one.';
    }
    if (index === 3) return 'Urgency suggestion: ' + (urgencyById(a.urgency.level) || { label: 'Medium' }).label + '. You choose.';
    var ex = state.expansion;
    if (ex && ex.skipped === 'no-translator') return 'Expansion needs a translator. Your English text is kept as written.';
    if (ex && ex.english) return 'Sentences completed from your own words. Ready for your review.';
    return 'Ready for your review. Nothing has been sent.';
  }

  function viewPreparing(state) {
    var steps = ['Check', 'Translate', 'Categorise', 'Extract', 'Prepare'];
    var current = typeof state.prepStep === 'number' ? state.prepStep : 0;
    var items = steps.map(function (name, i) {
      var cls = i < current ? 'is-done' : i === current ? 'is-active' : '';
      return '<li class="' + cls + '" data-step="' + i + '">' +
        '<span class="tick" aria-hidden="true"></span>' +
        '<span class="step-body"><span class="step-name">' + name + '</span>' +
        '<span class="step-detail">' + esc(prepStepDetail(state, i)) + '</span></span>' +
        '</li>';
    }).join('');
    return '<section class="screen screen--preparing">' +
      '<div class="view-top"><button type="button" class="back" data-action="home">← Home</button><span class="tag tag--warm">Local analysis</span></div>' +
      '<header class="screen-head screen-head--tight">' +
      '<h1 class="display display--sm">Preparing your complaint</h1>' +
      '<p class="lede">' + (state.geminiTranslated
        ? 'Your words were sent to Gemini to make an English draft. The rest runs in this browser.'
        : 'Everything here runs in this browser. Nothing is uploaded.') + '</p>' +
      '</header>' +
      '<ul class="checklist" aria-label="Local analysis checklist">' + items + '</ul>' +
      '<p class="hint" role="status" aria-live="polite">' + esc(state.translating ? MESSAGES.F21 : steps[Math.min(current, steps.length - 1)] + '…') + '</p>' +
      '<button type="button" class="btn btn--quiet" data-action="continue-check"' + (state.translating ? ' disabled' : '') + '>Continue now</button>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function categoryNote(state) {
    if (state.categoryId) return '';
    if (state.categoryStatus === 'weak' && state.categoryCandidate) {
      var cand = categoryById(state.categoryCandidate);
      return 'Is this about ' + (cand ? cand.label.toLowerCase() : 'this') + '? Choose a category below so it reaches the right department.';
    }
    if (state.categoryStatus === 'tie') return 'This could belong to more than one department. Choose the one that fits best.';
    if (state.categoryStatus === 'none') return 'We could not tell which department this belongs to. Choose a category below.';
    return 'Choose a category below.';
  }

  function gateHtml(g) {
    if (g.canSubmit) return '<p class="gate-ok">All checks passed. You can submit.</p>';
    return '<ul class="gate-list">' + g.reasons.map(function (r) {
      return '<li>' + esc(r.message) + '</li>';
    }).join('') + '</ul>';
  }

  function englishNotice(state) {
    var en = englishCheck(state.english);
    var needs = state.englishNonLatin || en.nonLatin || (!en.empty && en.words > 0 && en.words < 5);
    if (!needs) return '';
    return '<p class="banner banner--warm" role="alert" id="englishNotice">' + esc(MESSAGES.F3) + '</p>';
  }

  function shortWarning(state) {
    var en = englishCheck(state.english);
    if (en.empty || en.words >= 20) return '';
    return '<p class="banner banner--warm short-warning" role="status">' + esc(SHORT_WARNING) + '</p>';
  }

  function sourceTagClass(source) {
    if (source === 'spoken') return 'tag tag--green';
    if (source === 'answered') return 'tag tag--warm';
    return 'tag';
  }

  function detailsHtml(state) {
    var details = expandComplaint({
      transcript: state.transcript,
      english: state.english,
      answers: state.answers || null
    }).details;
    return '<div class="detail-tags" id="detailTags" aria-label="Where each detail came from">' +
      '<span class="field-label">Detail sources</span>' +
      '<ul class="detail-list">' + details.map(function (d) {
        return '<li><span class="detail-name">' + esc(d.label) + '</span>' +
          '<span class="detail-value">' + (d.value ? esc(d.value) : '<span class="muted">Not provided</span>') + '</span>' +
          '<span class="' + sourceTagClass(d.source) + '">' + esc(d.source) + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="hint">“not provided” means your words did not mention it. Nothing is assumed.</p>' +
      '</div>';
  }

  function locationTag(state) {
    if (state.pin && state.pin.verified) return '<span class="tag tag--green">Verified pin</span>';
    if (state.pin) return '<span class="tag tag--warm">Pin not confirmed</span>';
    if (state.typedLocation.trim()) return '<span class="tag tag--warm">Unverified text</span>';
    return '<span class="tag">Optional</span>';
  }

  function pinPanel(state) {
    if (!state.pin) return '<div id="pinPanel"><p class="hint">No pin yet. Tap the map, pick a search result, or use your location.</p></div>';
    var gps = state.pin.source === 'gps';
    var body = '';
    if (gps && !state.pin.verified) {
      body = '<p class="pin-ask" id="pinAsk">Is this the right place?</p>' +
        '<div class="actions actions--row">' +
        '<button type="button" class="btn btn--primary btn--sm" data-action="pin-yes">Yes</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-action="pin-change">Change</button>' +
        '</div>';
    } else if (gps) {
      body = '<p class="pin-state" id="pinState">Verified location from your device.</p>';
    } else {
      body = '<label class="pin-confirm"><input type="checkbox" id="pin-confirm" data-change="pin-confirm"' + (state.pin.verified ? ' checked' : '') + '> <span>I confirm this pin is the correct location</span></label>' +
        '<p class="pin-state" id="pinState">' + (state.pin.verified ? 'Verified location pin. It will be included with the complaint.' : 'Pin saved in this draft; confirm it before including it with the complaint.') + '</p>';
    }
    return '<div id="pinPanel" class="pin-panel">' + body +
      (state.pin.label ? '<p class="pin-state">' + esc(state.pin.label) + '</p>' : '') +
      '<p class="hint mono">' + formatCoord(state.pin.lat) + ', ' + formatCoord(state.pin.lng) + '</p>' +
      '</div>';
  }

  function viewCheck(state) {
    var g = gate(state);
    var en = g.english;
    var options = '<option value="">Choose a category</option>' + CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === state.categoryId ? ' selected' : '') + '>' + esc(c.label) + '</option>';
    }).join('');
    var cat = categoryById(state.categoryId);
    var urg = urgencyById(state.urgency);
    var suggestion = urgencyById(state.urgencySuggestion.level) || urgencyById('medium');
    var radios = URGENCIES.map(function (u) {
      return '<label class="u-card">' +
        '<input type="radio" name="urgency" value="' + u.id + '" data-change="urgency"' + (state.urgency === u.id ? ' checked' : '') + '>' +
        '<span class="u-body"><b>' + u.label + '</b><span>' + esc(u.hint) + '</span></span>' +
        '</label>';
    }).join('');
    return '<section class="screen screen--check">' +
      '<div class="view-top"><button type="button" class="back" data-action="home">← Home</button><span class="tag tag--warm">Not submitted yet</span></div>' +
      '<header class="screen-head screen-head--tight">' +
      '<h1 class="display display--sm">Review and submit</h1>' +
      '<p class="lede">Edit anything that sounds wrong. Nothing has been sent.</p>' +
      '</header>' +
      '<section class="card" aria-labelledby="englishLabel">' +
      '<div class="spread"><label class="field-label" id="englishLabel" for="english">English complaint</label><span class="counter' + (en.ok ? ' is-met' : ' is-short') + '" id="wordCount">' + en.words + ' / 5 English words</span></div>' +
      '<div class="draft-pair">' +
      '<div class="draft-main">' +
      '<textarea id="english" class="textarea" data-input="english" placeholder="Write the complaint in English. At least five words.">' + esc(state.english) + '</textarea>' +
      '<div id="shortWarningWrap">' + shortWarning(state) + '</div>' +
      '<p class="hint">At least five words of English. Local mode cannot translate automatically.</p>' +
      '</div>' +
      '<aside class="draft-source" aria-label="Your original words">' +
      '<span class="field-label">Your original words (' + esc(langName(state.lang)) + ')</span>' +
      '<p class="transcript-quote" id="originalTranscript" dir="auto">' + esc(state.transcript || 'No transcript. You typed this complaint.') + '</p>' +
      '</aside>' +
      '</div>' +
      '<div id="englishNoticeWrap">' + englishNotice(state) + '</div>' +
      '<div id="detailTagsWrap">' + detailsHtml(state) + '</div>' +
      '</section>' +
      '<section class="card" aria-labelledby="analysisLabel">' +
      '<div class="spread"><span class="tag">Local analysis</span><span class="hint">Simulated routing</span></div>' +
      '<h2 class="h3" id="analysisLabel">Suggested category</h2>' +
      '<label class="sr-only" for="category">Category</label>' +
      '<select id="category" class="select" data-change="category">' + options + '</select>' +
      '<div id="routing">' + (cat ? '<p class="routing"><strong>' + esc(cat.department) + '</strong><span>' + cat.slaHours + 'h simulated SLA</span></p>' : '') + '</div>' +
      '<p class="hint" id="categoryNote">' + esc(categoryNote(state)) + '</p>' +
      '</section>' +
      '<section class="card" aria-labelledby="urgencyLabel">' +
      '<h2 class="h3" id="urgencyLabel">How urgent is it?</h2>' +
      '<p class="suggest">Suggested: <span class="tag tag--warm">' + esc(suggestion.label) + '</span> ' + esc(state.urgencySuggestion.reason) + '</p>' +
      '<fieldset class="urgency-field"><legend class="sr-only">Urgency level</legend><div class="u-grid">' + radios + '</div></fieldset>' +
      '<p class="hint" id="urgencyReason">' + (urg ? 'You chose <strong>' + esc(urg.label) + '</strong>: ' + esc(urg.hint) : 'Your choice is required. We never select this for you.') + '</p>' +
      '</section>' +
      '<section class="card" aria-labelledby="locationLabel">' +
      '<div class="spread"><h2 class="h3" id="locationLabel">Location</h2><span id="locationTag">' + locationTag(state) + '</span></div>' +
      '<label class="field-label" for="typed-location">Landmark, street or area</label>' +
      '<input id="typed-location" class="input" data-input="typed-location" autocomplete="off" value="' + esc(state.typedLocation) + '" placeholder="e.g. Near Kukatpally bus stop, Hyderabad">' +
      '<p class="hint">Typed locations are saved as unverified text.</p>' +
      '<div class="map-block">' +
      '<div class="spread"><span class="field-label">Map</span><span class="hint">Tap to pin · India only</span></div>' +
      '<div id="cv-map" class="cv-map" role="application" aria-label="Map for pinning the complaint location"></div>' +
      '<div class="place-search">' +
      '<label class="sr-only" for="placeQuery">Search for a place in India</label>' +
      '<input id="placeQuery" class="input" type="search" placeholder="Search a place in India" autocomplete="off" enterkeyhint="search">' +
      '<button type="button" class="btn btn--sm" data-action="search">Search</button>' +
      '</div>' +
      '<div id="placeResults" class="place-results" aria-live="polite"></div>' +
      '<div class="map-actions">' +
      '<button type="button" class="btn btn--quiet btn--sm" data-action="locate">Use my location</button>' +
      '<button type="button" class="btn btn--quiet btn--sm" data-action="pin-remove"' + (state.pin ? '' : ' hidden') + '>Remove pin</button>' +
      '<span class="hint">OpenStreetMap · confirm the incident pin</span>' +
      '</div>' +
      '<div id="mapNotice">' + (state.mapMessage ? '<p class="banner banner--warn" role="alert">' + esc(state.mapMessage) + '</p>' : '') + '</div>' +
      pinPanel(state) +
      '</div>' +
      '</section>' +
      '<section class="card submit-card">' +
      '<h2 class="h3">Ready to file?</h2>' +
      '<div id="gateBox">' + gateHtml(g) + '</div>' +
      (state.submitError ? '<p class="banner banner--warn" role="alert">' + esc(state.submitError) + '</p>' : '') +
      '<p class="hint">Your reference is created only when you submit. Nothing leaves this browser.</p>' +
      '<button type="button" class="btn btn--primary btn--block" id="submit" data-action="submit"' + (g.canSubmit ? '' : ' disabled') + '>Confirm &amp; Submit</button>' +
      '<p class="tiny">Department routing, statuses and SLAs are simulated.</p>' +
      '</section>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function viewSuccess(state) {
    var c = state.complaint;
    if (!c) return viewNotFound(state);
    return '<section class="screen screen--success">' +
      '<div class="success-hero">' +
      '<div class="tick-big" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg></div>' +
      '<p class="eyebrow">Submitted</p>' +
      '<h1 class="display display--sm">Your complaint is logged</h1>' +
      '</div>' +
      (state.duplicate ? '<p class="banner banner--ok" role="status">' + esc(MESSAGES.F11) + '</p>' : '') +
      '<div class="ref-card">' +
      '<p class="ref-label">Reference number</p>' +
      '<p class="ref mono" id="reference">' + esc(c.reference) + '</p>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-action="read-ref">Read aloud</button>' +
      '<p class="hint" id="readStatus" role="status" aria-live="polite"></p>' +
      '</div>' +
      '<div class="card kv-card">' +
      '<dl class="kv">' +
      '<div class="kv-row"><dt>Category</dt><dd>' + esc(c.category.label) + '</dd></div>' +
      '<div class="kv-row"><dt>Department</dt><dd>' + esc(c.category.department) + '</dd></div>' +
      '<div class="kv-row"><dt>SLA</dt><dd>' + esc(String(c.category.slaHours)) + 'h simulated SLA</dd></div>' +
      '<div class="kv-row"><dt>Urgency</dt><dd>' + esc((urgencyById(c.urgency) || { label: c.urgency }).label) + '</dd></div>' +
      '<div class="kv-row"><dt>Location</dt><dd>' + esc(locationText(c)) + '</dd></div>' +
      '<div class="kv-row"><dt>Status</dt><dd>' + esc(c.statusLabel) + '</dd></div>' +
      '</dl>' +
      '</div>' +
      '<p class="closing">' + esc(SIMULATION) + '</p>' +
      '<div class="actions actions--row">' +
      '<a class="btn btn--primary" href="#/complaint/' + encodeURIComponent(c.id) + '">View complaint</a>' +
      '<a class="btn btn--ghost" href="#/home">File another</a>' +
      '</div>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function locationText(c) {
    if (c.location) {
      return (c.locationVerified ? 'Verified pin: ' : 'Unverified pin: ') + formatCoord(c.location.lat) + ', ' + formatCoord(c.location.lng) + (c.locationLabel ? ' · ' + c.locationLabel : '');
    }
    if (c.locationLabel) return 'Typed (unverified): ' + c.locationLabel;
    return 'Not provided';
  }

  function viewComplaint(state) {
    var c = state.complaint;
    if (!c) return viewNotFound(state);
    var when = '';
    try { when = new Date(c.createdAt).toLocaleString('en-IN'); } catch (e) { when = c.createdAt; }
    return '<section class="screen screen--complaint">' +
      '<div class="view-top"><a class="back" href="#/home">← Home</a><span class="tag tag--warm">Simulated</span></div>' +
      '<header class="screen-head screen-head--tight">' +
      '<p class="eyebrow">Complaint</p>' +
      '<h1 class="display display--sm mono">' + esc(c.reference) + '</h1>' +
      '<p class="muted">Filed ' + esc(when) + ' · stored in this browser only</p>' +
      '</header>' +
      '<div class="card">' +
      '<div class="spread"><span class="tag tag--green">' + esc(c.statusLabel) + '</span><span class="hint">' + esc((urgencyById(c.urgency) || { label: c.urgency }).label) + ' urgency</span></div>' +
      '<h2 class="h3">English complaint</h2>' +
      '<p class="prose-copy">' + esc(c.english) + '</p>' +
      '<dl class="kv">' +
      '<div class="kv-row"><dt>Category</dt><dd>' + esc(c.category.label) + '</dd></div>' +
      '<div class="kv-row"><dt>Department</dt><dd>' + esc(c.category.department) + ' <span class="tag tag--warm">simulated</span></dd></div>' +
      '<div class="kv-row"><dt>SLA</dt><dd>' + esc(String(c.category.slaHours)) + 'h simulated SLA</dd></div>' +
      '<div class="kv-row"><dt>Location</dt><dd>' + esc(locationText(c)) + '</dd></div>' +
      '</dl>' +
      (c.transcript ? '<details class="original"><summary>Original words (' + esc(langName(c.language)) + ')</summary><p dir="auto">' + esc(c.transcript) + '</p></details>' : '') +
      '</div>' +
      '<div class="card">' +
      '<h2 class="h3">Status</h2>' +
      '<ol class="timeline">' + (c.history || []).map(function (h) {
        return '<li><span class="timeline-dot" aria-hidden="true"></span><span><strong>' + esc(h.status === 'submitted' ? 'Submitted' : h.status) + '</strong><span class="muted">' + esc(h.note || '') + '</span></span></li>';
      }).join('') + '</ol>' +
      '<p class="hint">Statuses and timelines are simulated in this prototype.</p>' +
      '</div>' +
      '<p class="closing">' + esc(SIMULATION) + '</p>' +
      '<div class="actions actions--row"><a class="btn btn--ghost" href="#/home">← Back to home</a></div>' +
      '</section>';
  }

  function complaintTitle(c) {
    var text = String((c && c.english) || '').trim();
    if (!text) return (c && c.reference) || 'Complaint';
    var first = text.split(/[.!?]/)[0].trim() || text;
    if (first.length > 90) first = first.slice(0, 87).trim() + '…';
    return first;
  }

  function locationSourceLabel(c) {
    if (c.location && c.locationVerified) return c.location_source === 'gps' ? 'GPS position, confirmed by you' : 'Map pin, confirmed by you';
    if (c.location) return 'Map pin, not confirmed';
    if (c.locationLabel) return 'Typed area, unverified';
    return 'Not provided';
  }

  function portalField(id, label, value) {
    return '<label class="field-label" for="' + id + '">' + esc(label) + '</label>' +
      '<input class="input" id="' + id + '" type="text" readonly value="' + esc(value) + '" />';
  }

  function viewPortal(state) {
    var c = state.complaint;
    if (!c) return viewNotFound(state);
    var urg = urgencyById(c.urgency) || { label: c.urgency };
    return '<section class="screen screen--portal">' +
      '<div class="view-top"><a class="back" href="#/home">← Home</a><span class="tag tag--warm">Prototype only</span></div>' +
      '<header class="screen-head screen-head--tight">' +
      '<p class="eyebrow">Simulated municipal portal (prototype)</p>' +
      '<h1 class="display display--sm">Complaint received</h1>' +
      '</header>' +
      '<p class="banner banner--warm portal-banner" role="note">This is a simulation. No government system is contacted.</p>' +
      '<div class="card portal-form">' +
      '<div class="spread"><span class="field-label">Read-only form</span><span class="tag">No connection</span></div>' +
      portalField('portal-title', 'Title', complaintTitle(c)) +
      portalField('portal-category', 'Category', c.category.label) +
      portalField('portal-department', 'Department', c.category.department) +
      portalField('portal-location', 'Location', locationText(c)) +
      portalField('portal-location-source', 'Location source', locationSourceLabel(c)) +
      portalField('portal-urgency', 'Urgency', urg.label) +
      '<label class="field-label" for="portal-english">English text</label>' +
      '<textarea class="textarea" id="portal-english" rows="4" readonly>' + esc(c.english) + '</textarea>' +
      portalField('portal-reference', 'Reference ID', c.reference) +
      '</div>' +
      '<a class="btn btn--primary btn--block" href="#/success">Continue to confirmation</a>' +
      '<p class="hint">This form only displays what is stored in this browser. Nothing was transmitted.</p>' +
      '<p class="privacy">' + PRIVACY + '</p>' +
      '</section>';
  }

  function viewNotFound() {
    return '<section class="screen screen--notice">' +
      '<div class="view-top"><a class="back" href="#/home">← Home</a></div>' +
      '<h1 class="display display--sm">That screen does not exist</h1>' +
      '<p class="lede">The link may be old or mistyped. Start a new report from the home screen.</p>' +
      '<a class="btn btn--primary" href="#/home">Go home</a>' +
      '</section>';
  }

  var views = {
    home: viewHome,
    listen: viewListen,
    preparing: viewPreparing,
    check: viewCheck,
    portal: viewPortal,
    success: viewSuccess,
    complaint: viewComplaint,
    notFound: viewNotFound
  };

  /* -------------------------------------------------------------- app */

  var env = { win: null, doc: null };
  var store = null;
  var voice = null;
  var orbArt = null;
  var appState = makeState();
  var activeMap = null;
  var locationLookupId = 0;
  var prepTimers = [];
  var saveTimer = null;
  var suppressVoice = false;
  var startOnNavigate = false;
  var spokenFor = null;
  var inverted = false;

  function path() {
    try {
      var raw = String((env.win && env.win.location && env.win.location.hash) || '').replace(/^#/, '');
      return (raw.split('?')[0] || '/home').replace(/\/+$/, '') || '/home';
    } catch (e) {
      return '/home';
    }
  }

  function parsePath() {
    var p = path();
    var parts = p.split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'home') return { name: 'home' };
    if (parts[0] === 'listen') return { name: 'listen' };
    if (parts[0] === 'preparing') return { name: 'preparing' };
    if (parts[0] === 'check') return { name: 'check' };
    if (parts[0] === 'portal' && parts[1]) {
      var pid = parts[1];
      try { pid = decodeURIComponent(pid); } catch (e) { /* ignore */ }
      return { name: 'portal', id: pid };
    }
    if (parts[0] === 'success') return { name: 'success' };
    if (parts[0] === 'complaint' && parts[1]) {
      var id = parts[1];
      try { id = decodeURIComponent(id); } catch (e) { /* ignore */ }
      return { name: 'complaint', id: id };
    }
    return { name: 'notFound' };
  }

  function isListening() {
    return !!(appState.voice && (appState.voice.status === 'listening' || appState.voice.status === 'starting'));
  }

  function announce(msg) {
    if (!env.doc) return;
    var el = env.doc.getElementById('live');
    if (el) el.textContent = msg || '';
  }

  function navigate(hash) {
    try {
      if (env.win.location.hash === hash) renderCurrent();
      else env.win.location.hash = hash;
    } catch (e) {
      renderCurrent();
    }
  }

  function saveDraftSoon() {
    if (saveTimer) {
      try { env.win.clearTimeout(saveTimer); } catch (e) { /* ignore */ }
    }
    saveTimer = env.win.setTimeout(function () { saveDraftNow(); }, 200);
  }

  function saveDraftNow() {
    if (!store) return;
    var res = store.saveDraft({
      lang: appState.lang,
      transcript: appState.transcript,
      english: appState.english,
      categoryId: appState.categoryId,
      categoryManuallySelected: appState.categoryManuallySelected,
      categoryStatus: appState.categoryStatus,
      categoryCandidate: appState.categoryCandidate,
      urgency: appState.urgency,
      urgencySuggestion: appState.urgencySuggestion,
      typedLocation: appState.typedLocation,
      pin: validPin(appState.pin),
      idempotencyKey: appState.idempotencyKey,
      stage: path() === '/check' ? 'check' : path() === '/listen' ? 'listen' : 'home'
    });
    if (res && res.ok === false) {
      appState.storageBlocked = true;
      announce(MESSAGES.F18);
    }
  }

  function validPin(value) {
    if (!value) return null;
    var lib = mapLib();
    if (!lib || !lib.pin || typeof lib.pin.place !== 'function') return null;
    var placed = lib.pin.place(null, value.lat, value.lng);
    if (!placed.ok) return null;
    var restored = value.verified === true ? lib.pin.confirm(placed.pin) : placed.pin;
    if (!restored) return null;
    restored.source = String(value.source || '');
    restored.label = String(value.label || '');
    return restored;
  }

  function hydrateDraft() {
    var draft = store.getDraft();
    appState.draft = draft;
    appState.needsResume = draftHasContent(draft);
    if (draft) {
      appState.lang = draft.lang || appState.lang;
      appState.transcript = draft.transcript || '';
      appState.english = draft.english || '';
      appState.categoryId = draft.categoryId || '';
      appState.categoryManuallySelected = !!draft.categoryManuallySelected;
      appState.categoryStatus = draft.categoryStatus || 'none';
      appState.categoryCandidate = draft.categoryCandidate || null;
      appState.urgency = draft.urgency || '';
      appState.urgencySuggestion = draft.urgencySuggestion || appState.urgencySuggestion;
      appState.typedLocation = draft.typedLocation || '';
      appState.pin = validPin(draft.pin);
      appState.idempotencyKey = draft.idempotencyKey || '';
      appState.englishNonLatin = containsNonLatin(appState.transcript);
    }
  }

  function hydrateStoreExtras() {
    var profile = store.getProfile();
    if (profile && profile.lang) appState.lang = profile.lang;
    else if (env.win && env.win.navigator) {
      var nav = env.win.navigator.language || env.win.navigator.userLanguage || '';
      if (/^hi\b/i.test(String(nav))) appState.lang = 'hi-IN';
    }
    var settings = store.getSettings();
    appState.readAloud = settings.readAloud !== false;
    appState.complaintCount = store.getComplaintCount();
    appState.storageBlocked = !store.persistent;

    var gemini = store.getGemini() || {};
    var globalKey = '';
    var globalModel = '';
    if (env.win) {
      globalKey = env.win.CV_GEMINI_API_KEY || '';
      globalModel = env.win.CV_GEMINI_MODEL || '';
    }
    appState.geminiKey = String(gemini.apiKey || globalKey || '').trim();
    appState.geminiModel = String(gemini.model || globalModel || GEMINI_MODEL).trim() || GEMINI_MODEL;
    appState.hasGeminiKey = !!appState.geminiKey;
    appState.geminiEnabled = !!appState.geminiKey && !!geminiLib();
  }

  function resetComplaintState(keepLang) {
    var lang = keepLang ? appState.lang : 'en-IN';
    var readAloud = appState.readAloud;
    var geminiKey = appState.geminiKey;
    var geminiModel = appState.geminiModel;
    var hasGeminiKey = appState.hasGeminiKey;
    var geminiEnabled = appState.geminiEnabled;
    appState = makeState({
      lang: lang,
      readAloud: readAloud,
      complaintCount: store ? store.getComplaintCount() : 0,
      draft: store ? store.getDraft() : null,
      geminiKey: geminiKey,
      geminiModel: geminiModel,
      hasGeminiKey: hasGeminiKey,
      geminiEnabled: geminiEnabled
    });
    appState.needsResume = draftHasContent(appState.draft);
  }

  /* Expansion runs after cleanup, and only over text the citizen has not
     edited, so their own wording is never overwritten. */
  function applyExpansion() {
    var transcript = String(appState.transcript || '').trim();
    var english = String(appState.english || '').trim();
    var untouched = !english || english.replace(/\s+/g, ' ').toLowerCase() === transcript.replace(/\s+/g, ' ').toLowerCase();
    var res = expandComplaint({
      transcript: transcript,
      english: english,
      answers: appState.answers || null,
      translator: !!appState.geminiTranslated
    });
    appState.expansion = res;
    if (untouched && res.english) appState.english = res.english;
    return res;
  }

  function computeAnalysis() {
    var analysisText = String(appState.english || '').trim() || appState.transcript;
    var a = analyse(analysisText, appState.lang);
    appState.analysis = a;
    appState.englishNonLatin = containsNonLatin(appState.transcript);
    if (!appState.english.trim() && a.englishDraft) appState.english = a.englishDraft;
    applyExpansion();
    if (!appState.categoryManuallySelected) {
      appState.categoryStatus = a.category.status;
      appState.categoryCandidate = a.category.candidateId;
      appState.categoryScore = a.category.score;
      appState.categoryId = a.category.status === 'ok' ? a.category.categoryId : '';
    }
    appState.urgencySuggestion = a.urgency;
    return a;
  }

  function updateCategoryFromText() {
    if (appState.categoryManuallySelected) return;
    var category = categorise(String(appState.english || '').trim() || appState.transcript);
    appState.categoryStatus = category.status;
    appState.categoryCandidate = category.candidateId;
    appState.categoryScore = category.score;
    appState.categoryId = category.status === 'ok' ? category.categoryId : '';
  }

  function ensureKey() {
    if (!appState.idempotencyKey) appState.idempotencyKey = uid();
    return appState.idempotencyKey;
  }

  function speak(text) {
    var win = env.win;
    if (!win || !win.speechSynthesis || typeof win.SpeechSynthesisUtterance !== 'function') return false;
    try {
      var utter = new win.SpeechSynthesisUtterance(text);
      utter.lang = 'en-IN';
      utter.rate = 0.95;
      win.speechSynthesis.cancel();
      win.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function readReference(complaint) {
    if (!complaint) return;
    var spoken = speak('Complaint reference ' + complaint.reference + '. ' + SIMULATION);
    var status = env.doc && env.doc.getElementById('readStatus');
    if (status) status.textContent = spoken ? 'Reading the reference aloud.' : 'Read aloud is not available in this browser.';
    announce('Reference ' + complaint.reference);
  }

  /* ---------------------------------------------------------- map wiring */

  function mapLib() {
    if (!env.win) return null;
    return env.win.CVMap || (typeof globalThis !== 'undefined' ? globalThis.CVMap : null) || null;
  }

  function destroyMap() {
    locationLookupId += 1;
    if (activeMap) {
      try { activeMap.destroy(); } catch (e) { /* ignore */ }
      activeMap = null;
    }
  }

  function initCheckMap() {
    if (activeMap) return;
    if (path() !== '/check') return;
    var lib = mapLib();
    var container = env.doc.getElementById('cv-map');
    if (!container) return;
    if (!lib || typeof lib.create !== 'function') {
      appState.mapMessage = MESSAGES.F10;
      paintMapNotice();
      return;
    }
    var instance = null;
    try {
      instance = lib.create({
        container: container,
        lat: appState.pin ? appState.pin.lat : null,
        lng: appState.pin ? appState.pin.lng : null,
        onPin: function (lat, lng) {
          if (instance && activeMap !== instance) return;
          var result = lib.pin.place(appState.pin, lat, lng);
          if (!result.ok) {
            appState.mapMessage = MESSAGES.F16;
          } else {
            appState.pin = Object.assign({}, result.pin, {
              source: 'map',
              label: 'Manually adjusted map location'
            });
            appState.mapMessage = '';
          }
          locationLookupId += 1;
          appState.placeResults = [];
          var resultsBox = env.doc.getElementById('placeResults');
          if (resultsBox) resultsBox.innerHTML = '';
          saveDraftNow();
          paintLocation();
        },
        onFail: function () {
          if (instance && activeMap !== instance) return;
          appState.mapMessage = MESSAGES.F10;
          paintMapNotice();
        }
      });
    } catch (e) {
      instance = null;
      appState.mapMessage = MESSAGES.F10;
      paintMapNotice();
      return;
    }
    activeMap = instance;
    if (!activeMap) {
      appState.mapMessage = MESSAGES.F10;
      paintMapNotice();
      return;
    }
    focusComplaintLocation(lib, activeMap);
  }

  function focusComplaintLocation(lib, mapInstance) {
    if (appState.pin) return;
    var query = String(appState.typedLocation || '').trim() ||
      complaintLocationQuery(appState.english || appState.transcript);
    if (!query || !lib || typeof lib.geocode !== 'function') {
      appState.mapMessage = MESSAGES.F15;
      paintLocation();
      var missingBox = env.doc.getElementById('placeResults');
      if (missingBox) missingBox.innerHTML = '<p class="hint" role="status">' + esc(MESSAGES.F15) + ' Search for a nearby landmark or move the map pin.</p>';
      return;
    }
    var requestId = ++locationLookupId;
    var box = env.doc.getElementById('placeResults');
    if (box) box.innerHTML = '<p class="hint" role="status">Identifying the incident location…</p>';
    var fetcher = env.win && typeof env.win.fetch === 'function' ? env.win.fetch.bind(env.win) : undefined;
    Promise.resolve()
      .then(function () { return lib.geocode(query, { fetch: fetcher }); })
      .then(function (res) {
        if (requestId !== locationLookupId || activeMap !== mapInstance) return;
        if (!res || !res.ok || !res.results || !res.results.length) {
          appState.mapMessage = res && res.reason === 'empty' ? MESSAGES.F15 : MESSAGES.F10;
          paintLocation();
          if (box) box.innerHTML = '<p class="hint" role="status">' + esc(appState.mapMessage) + ' Search for a nearby landmark or move the map pin.</p>';
          return;
        }
        appState.mapMessage = '';
        if (res.results.length === 1) {
          placePinResult(res.results[0], 'complaint');
          return;
        }
        appState.placeResults = res.results;
        renderPlaceResults(res.results, 'Several places match. Choose the incident location to place the marker.');
      })
      .catch(function () {
        if (requestId !== locationLookupId || activeMap !== mapInstance) return;
        appState.mapMessage = MESSAGES.F10;
        paintLocation();
        if (box) box.innerHTML = '<p class="hint" role="status">' + esc(MESSAGES.F10) + '</p>';
      });
  }

  function paintMapNotice() {
    var el = env.doc.getElementById('mapNotice');
    if (el) el.innerHTML = appState.mapMessage ? '<p class="banner banner--warn" role="alert">' + esc(appState.mapMessage) + '</p>' : '';
  }

  function paintPinPanel() {
    var el = env.doc.getElementById('pinPanel');
    if (el) el.innerHTML = pinPanel(appState).replace(/^<div id="pinPanel"[^>]*>/, '').replace(/<\/div>$/, '');
    var tag = env.doc.getElementById('locationTag');
    if (tag) tag.innerHTML = locationTag(appState);
    var remove = env.doc.querySelector('[data-action="pin-remove"]');
    if (remove) {
      if (appState.pin) remove.removeAttribute('hidden');
      else remove.setAttribute('hidden', 'hidden');
    }
  }

  function paintLocation() {
    paintMapNotice();
    paintPinPanel();
  }

  function renderPlaceResults(results, message) {
    var box = env.doc.getElementById('placeResults');
    if (!box) return;
    box.innerHTML = '<ul class="place-list">' + results.map(function (r, i) {
      return '<li><button type="button" class="place-result" data-action="pick-place" data-index="' + i + '">' +
        esc(r.name || 'Unnamed location') + '</button></li>';
    }).join('') + '</ul><p class="hint">' + esc(message) + '</p>';
  }

  function placePinResult(result, source) {
    var lib = mapLib();
    if (!lib) return;
    var placed = result && lib.pin.place(appState.pin, result.lat, result.lng);
    if (!placed || !placed.ok) {
      appState.mapMessage = MESSAGES.F16;
      paintLocation();
      return;
    }
    var markerShown = activeMap && typeof activeMap.show === 'function' &&
      activeMap.show(placed.pin.lat, placed.pin.lng);
    if (!markerShown) {
      appState.mapMessage = MESSAGES.F10;
      paintLocation();
      return;
    }
    appState.pin = Object.assign({}, placed.pin, {
      source: source || 'search',
      label: String(result.name || 'Selected incident location')
    });
    appState.mapMessage = '';
    appState.placeResults = [];
    locationLookupId += 1;
    var box = env.doc.getElementById('placeResults');
    if (box) box.innerHTML = '<p class="hint" role="status">Selected: ' + esc(appState.pin.label) + '</p>';
    saveDraftNow();
    paintLocation();
  }

  function doSearch() {
    var lib = mapLib();
    var input = env.doc.getElementById('placeQuery');
    var box = env.doc.getElementById('placeResults');
    if (!lib) {
      appState.mapMessage = MESSAGES.F10;
      paintLocation();
      return;
    }
    var q = input ? String(input.value || '').trim() : '';
    var requestId = ++locationLookupId;
    appState.placeResults = [];
    if (box) box.innerHTML = '<p class="hint">Searching…</p>';
    if (q.length < 3) {
      if (box) box.innerHTML = '<p class="hint">Type at least three letters, then search.</p>';
      return;
    }
    var fetcher = env.win && typeof env.win.fetch === 'function' ? env.win.fetch.bind(env.win) : undefined;
    Promise.resolve().then(function () { return lib.geocode(q, { fetch: fetcher }); }).then(function (res) {
      if (requestId !== locationLookupId || activeMap === null) return;
      if (!res || !res.ok) {
        appState.mapMessage = res && res.reason === 'empty' ? MESSAGES.F15 : MESSAGES.F10;
        paintLocation();
        if (box) box.innerHTML = '<p class="hint" role="status">' + esc(appState.mapMessage) + ' Your current pin was kept.</p>';
        return;
      }
      appState.placeResults = res.results || [];
      if (!appState.placeResults.length) {
        appState.mapMessage = MESSAGES.F15;
        paintLocation();
        if (box) box.innerHTML = '<p class="hint" role="status">' + esc(MESSAGES.F15) + ' Your current pin was kept.</p>';
        return;
      }
      appState.mapMessage = '';
      renderPlaceResults(appState.placeResults, 'Choose the matching address to move the marker. Your current pin stays until you choose.');
    }).catch(function () {
      if (requestId !== locationLookupId || activeMap === null) return;
      appState.mapMessage = MESSAGES.F10;
      paintLocation();
      if (box) box.innerHTML = '<p class="hint" role="status">' + esc(MESSAGES.F10) + ' Your current pin was kept.</p>';
    });
  }

  function useMyLocation() {
    var nav = env.win && env.win.navigator;
    if (!nav || !nav.geolocation || typeof nav.geolocation.getCurrentPosition !== 'function') {
      appState.mapMessage = 'Location is not available in this browser. Tap the map instead.';
      paintLocation();
      return;
    }
    var requestId = ++locationLookupId;
    var mapInstance = activeMap;
    nav.geolocation.getCurrentPosition(function (pos) {
      if (requestId !== locationLookupId || activeMap !== mapInstance) return;
      var lib = mapLib();
      if (!lib || !activeMap) return;
      var placed = lib.pin.place(null, pos.coords.latitude, pos.coords.longitude);
      if (!placed.ok) {
        appState.mapMessage = placed.reason === 'outside' ? MESSAGES.F16 : MESSAGES.F10;
        paintLocation();
        return;
      }
      if (typeof activeMap.show !== 'function' || !activeMap.show(placed.pin.lat, placed.pin.lng)) {
        appState.mapMessage = MESSAGES.F10;
        paintLocation();
        return;
      }
      appState.pin = Object.assign({}, placed.pin, {
        source: 'gps',
        label: 'Device location (selected by you)'
      });
      appState.mapMessage = '';
      saveDraftNow();
      paintLocation();
      announce('Is this the right place?');
    }, function () {
      if (requestId !== locationLookupId || activeMap !== mapInstance) return;
      appState.mapMessage = 'We could not read your location. Tap the map instead.';
      paintLocation();
      var typed = env.doc.getElementById('typed-location');
      if (typed && typeof typed.focus === 'function') typed.focus();
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  /* ------------------------------------------------------- render + gate */

  function gateBoxHtml() {
    return gateHtml(gate(appState));
  }

  function englishNoticeForState() {
    return englishNotice(appState);
  }

  function refreshGate() {
    var g = gate(appState);
    var submit = env.doc.getElementById('submit');
    if (submit) submit.disabled = !g.canSubmit;
    var box = env.doc.getElementById('gateBox');
    if (box) box.innerHTML = gateHtml(g);
    var wc = env.doc.getElementById('wordCount');
    if (wc) {
      wc.textContent = g.english.words + ' / 5 English words';
      wc.className = 'counter' + (g.english.ok ? ' is-met' : ' is-short');
    }
    var wrap = env.doc.getElementById('englishNoticeWrap');
    if (wrap) wrap.innerHTML = englishNotice(appState);
    var shortWrap = env.doc.getElementById('shortWarningWrap');
    if (shortWrap) shortWrap.innerHTML = shortWarning(appState);
    var tagsWrap = env.doc.getElementById('detailTagsWrap');
    if (tagsWrap) tagsWrap.innerHTML = detailsHtml(appState);
    var reason = env.doc.getElementById('urgencyReason');
    var urg = urgencyById(appState.urgency);
    if (reason) {
      reason.innerHTML = urg
        ? 'You chose <strong>' + esc(urg.label) + '</strong>: ' + esc(urg.hint)
        : 'Your choice is required. We never select this for you.';
    }
  }

  function refreshCategory() {
    var cat = categoryById(appState.categoryId);
    var select = env.doc.getElementById('category');
    if (select && select.value !== appState.categoryId) select.value = appState.categoryId;
    var routing = env.doc.getElementById('routing');
    if (routing) {
      routing.innerHTML = cat ? '<p class="routing"><strong>' + esc(cat.department) + '</strong><span>' + cat.slaHours + 'h simulated SLA</span></p>' : '';
    }
    var note = env.doc.getElementById('categoryNote');
    if (note) note.textContent = categoryNote(appState);
    refreshGate();
  }

  function renderCurrent() {
    if (!env.doc) return;
    var route = parsePath();
    if (activeMap) destroyMap();
    if (route.name !== 'listen' && isListening()) {
      suppressVoice = true;
      try { voice.stop(); } catch (e) { /* ignore */ }
      try { appState.voice = voice.getState(); } catch (e) { /* ignore */ }
      suppressVoice = false;
    }
    if (route.name !== 'preparing') clearPrepTimers();

    var view = env.doc.getElementById('view');
    if (!view) return;
    var html = '';
    if (route.name === 'home') {
      appState.complaintCount = store ? store.getComplaintCount() : 0;
      appState.storageBlocked = store ? !store.persistent : false;
      html = viewHome(appState);
    } else if (route.name === 'listen') {
      html = viewListen(appState);
    } else if (route.name === 'preparing') {
      html = viewPreparing(appState);
    } else if (route.name === 'check') {
      html = viewCheck(appState);
    } else if (route.name === 'portal') {
      appState.complaint = store ? store.getComplaint(route.id) : null;
      html = viewPortal(appState);
    } else if (route.name === 'success') {
      if (!appState.complaint) appState.complaint = store ? store.getLast() : null;
      html = viewSuccess(appState);
    } else if (route.name === 'complaint') {
      appState.complaint = store ? store.getComplaint(route.id) : null;
      html = viewComplaint(appState);
    } else {
      html = viewNotFound();
    }
    view.innerHTML = html;
    if (orbArt) orbArt.sync();
    try {
      env.doc.title = route.name === 'portal' && appState.complaint ? 'Simulated portal · ' + appState.complaint.reference
        : route.name === 'success' ? 'Complaint submitted · CivicVoice'
        : route.name === 'complaint' && appState.complaint ? appState.complaint.reference + ' · CivicVoice'
          : route.name === 'home' ? 'CivicVoice — speak it, file it'
            : 'CivicVoice · ' + route.name;
    } catch (e) { /* ignore */ }

    if (route.name === 'check') {
      initCheckMap();
    }
    if (route.name === 'preparing') {
      startPreparing();
    }
    if (route.name === 'success' && appState.complaint && appState.readAloud && spokenFor !== appState.complaint.id) {
      spokenFor = appState.complaint.id;
      readReference(appState.complaint);
    }
    if (route.name === 'listen' && startOnNavigate) {
      startOnNavigate = false;
      startVoice();
    }
    if (path() !== '/listen' && isListening()) {
      // route changed away; stop for privacy
      suppressVoice = true;
      try { voice.stop(); } catch (e) { /* ignore */ }
      try { appState.voice = voice.getState(); } catch (e) { /* ignore */ }
      suppressVoice = false;
    }
  }

  /* ----------------------------------------------------------- actions */

  function startVoice() {
    if (!voice) return;
    voice.setLang(appState.lang);
    appState.voice = { status: 'starting', interim: '', final: appState.transcript, message: '', code: null, listening: true };
    renderCurrent();
    voice.start(appState.lang, appState.transcript);
  }

  function stopVoice() {
    var snap = voice ? voice.stop() : null;
    var text = composeText(snap ? snap.final : appState.voice.final, snap ? snap.interim : appState.voice.interim);
    if (text.trim()) appState.transcript = text.trim();
    appState.voice = { status: appState.transcript ? 'stopped' : 'idle', interim: '', final: '', message: '', code: null, listening: false };
    appState.emptyAfterStop = !appState.transcript.trim();
    if (appState.emptyAfterStop) announce(MESSAGES.F4);
    saveDraftNow();
    renderCurrent();
  }

  function orbAction() {
    if (isListening()) {
      stopVoice();
      return;
    }
    if (path() === '/listen') {
      startVoice();
      return;
    }
    appState.typedMode = false;
    startOnNavigate = true;
    navigate('#/listen');
  }

  function typeInstead() {
    if (isListening() || (voice && voice.getState().status === 'starting')) {
      try { voice.stop(); } catch (e) { /* ignore */ }
    }
    appState.voice = { status: 'idle', interim: '', final: '', message: '', code: null, listening: false };
    appState.typedMode = true;
    appState.emptyAfterStop = false;
    startOnNavigate = false;
    if (path() !== '/listen') navigate('#/listen');
    else renderCurrent();
    if (env.win && env.win.setTimeout) {
      env.win.setTimeout(function () {
        var ta = env.doc.getElementById('transcript');
        if (ta && ta.focus) ta.focus();
      }, 30);
    }
  }

  function prepareFlow() {
    if (!appState.transcript.trim() && !appState.english.trim()) {
      appState.emptyAfterStop = true;
      renderCurrent();
      return;
    }
    computeAnalysis();
    ensureKey();
    appState.prepStarted = false;
    appState.prepStep = 0;
    saveDraftNow();
    navigate('#/preparing');
  }

  function clearPrepTimers() {
    prepTimers.forEach(function (t) {
      try { env.win.clearTimeout(t); } catch (e) { /* ignore */ }
    });
    prepTimers = [];
  }

  function paintPreparing() {
    var step = typeof appState.prepStep === 'number' ? appState.prepStep : 0;
    var lis = env.doc.querySelectorAll ? env.doc.querySelectorAll('.checklist li') : [];
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      var idx = Number(li.getAttribute('data-step'));
      li.className = idx < step ? 'is-done' : idx === step ? 'is-active' : '';
    }
  }

  function startPreparing() {
    clearPrepTimers();
    appState.prepStarted = true;
    computeAnalysis();
    ensureKey();
    appState.prepStep = 0;
    var reduce = false;
    try {
      reduce = !!(env.win.matchMedia && env.win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { /* ignore */ }
    var stepMs = reduce ? 90 : 300;
    var i;
    for (i = 0; i < 5; i++) {
      (function (index) {
        prepTimers.push(env.win.setTimeout(function () {
          appState.prepStep = index + 1;
          paintPreparing();
          if (index === 4) {
            prepTimers.push(env.win.setTimeout(function () {
              saveDraftNow();
              navigate('#/check');
            }, stepMs));
          }
        }, stepMs * (index + 1)));
      })(i);
    }
  }

  function handleSubmit() {
    if (appState.submitting) return;
    var g = gate(appState);
    if (!g.canSubmit) {
      refreshGate();
      announce(g.messages[0] || '');
      return;
    }
    appState.submitting = true;
    ensureKey();
    var btn = env.doc.getElementById('submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting…'; }
    var urg = urgencyById(appState.urgency);
    var res = store.createComplaint({
      idempotencyKey: appState.idempotencyKey,
      language: appState.lang,
      transcript: appState.transcript,
      english: appState.english,
      categoryId: appState.categoryId,
      urgency: appState.urgency,
      urgencyReason: urg ? urg.hint : '',
      location: appState.pin && appState.pin.verified ? { lat: appState.pin.lat, lng: appState.pin.lng } : null,
      locationVerified: !!(appState.pin && appState.pin.verified),
      locationSource: appState.pin && appState.pin.verified ? (appState.pin.source === 'gps' ? 'gps' : 'map') : '',
      locationLabel: appState.pin && appState.pin.label
        ? appState.pin.label
        : appState.typedLocation
    });
    appState.submitting = false;
    if (!res.ok) {
      appState.submitError = res.message || MESSAGES.F17;
      appState.notice = appState.submitError;
      if (btn) { btn.textContent = 'Confirm & Submit'; btn.disabled = false; }
      announce(appState.submitError);
      renderCurrent();
      return;
    }
    var complaint = res.complaint;
    appState.complaint = complaint;
    appState.duplicate = !!res.duplicate;
    appState.complaintCount = store.getComplaintCount();
    appState.needsResume = false;
    appState.draft = null;
    appState.transcript = '';
    appState.english = '';
    appState.categoryId = '';
    appState.categoryManuallySelected = false;
    appState.urgency = '';
    appState.typedLocation = '';
    appState.pin = null;
    appState.idempotencyKey = '';
    appState.englishNonLatin = false;
    appState.emptyAfterStop = false;
    appState.submitError = '';
    store.clearDraft();
    navigate('#/portal/' + encodeURIComponent(complaint.id));
  }

  function clearLocalData() {
    var ok = true;
    try {
      if (env.win && typeof env.win.confirm === 'function') {
        ok = env.win.confirm('Delete every CivicVoice draft and complaint stored in this browser? This cannot be undone.');
      }
    } catch (e) { ok = true; }
    if (!ok) return;
    store.clearAll();
    resetComplaintState(true);
    appState.notice = 'Local data cleared.';
    spokenFor = null;
    navigate('#/home');
    renderCurrent();
  }

  function resumeDraft() {
    var draft = appState.draft || store.getDraft();
    if (!draft) { renderCurrent(); return; }
    appState.transcript = draft.transcript || '';
    appState.english = draft.english || '';
    appState.categoryId = draft.categoryId || '';
    appState.categoryManuallySelected = !!draft.categoryManuallySelected;
    appState.categoryStatus = draft.categoryStatus || appState.categoryStatus;
    appState.categoryCandidate = draft.categoryCandidate || null;
    appState.urgency = draft.urgency || '';
    appState.urgencySuggestion = draft.urgencySuggestion || appState.urgencySuggestion;
    appState.typedLocation = draft.typedLocation || '';
    appState.pin = validPin(draft.pin);
    appState.idempotencyKey = draft.idempotencyKey || '';
    appState.englishNonLatin = containsNonLatin(appState.transcript);
    appState.needsResume = false;
    if (draft.stage === 'check' || (draft.english && draft.categoryId)) navigate('#/check');
    else navigate('#/listen');
  }

  function discardDraft() {
    store.clearDraft();
    appState.draft = null;
    appState.needsResume = false;
    appState.transcript = '';
    appState.english = '';
    appState.categoryId = '';
    appState.categoryManuallySelected = false;
    appState.urgency = '';
    appState.typedLocation = '';
    appState.pin = null;
    appState.idempotencyKey = '';
    renderCurrent();
  }

  function setLanguage(code) {
    if (!localeByCode(code) || localeByCode(code).code !== code) return;
    appState.lang = code;
    store.saveProfile({ lang: code });
    if (isListening()) {
      suppressVoice = true;
      try { voice.stop(); } catch (e) { /* ignore */ }
      suppressVoice = false;
      appState.voice = { status: 'idle', interim: '', final: '', message: '', code: null, listening: false };
      startVoice();
    }
  }

  function handleAction(action, el) {
    if (action === 'orb') { orbAction(); return; }
    if (action === 'type') { typeInstead(); return; }
    if (action === 'stop') { stopVoice(); return; }
    if (action === 'again') { startVoice(); return; }
    if (action === 'prepare') { prepareFlow(); return; }
    if (action === 'continue-check') {
      clearPrepTimers();
      ensureKey();
      saveDraftNow();
      navigate('#/check');
      return;
    }
    if (action === 'home') { navigate('#/home'); return; }
    if (action === 'resume') { resumeDraft(); return; }
    if (action === 'discard-draft') { discardDraft(); return; }
    if (action === 'clear-transcript') {
      appState.transcript = '';
      appState.emptyAfterStop = false;
      saveDraftSoon();
      renderCurrent();
      return;
    }
    if (action === 'submit') { handleSubmit(); return; }
    if (action === 'search') { doSearch(); return; }
    if (action === 'locate') { useMyLocation(); return; }
    if (action === 'pin-remove') {
      locationLookupId += 1;
      appState.pin = null;
      appState.mapMessage = '';
      appState.placeResults = [];
      var removeResults = env.doc.getElementById('placeResults');
      if (removeResults) removeResults.innerHTML = '';
      if (activeMap && typeof activeMap.clear === 'function') activeMap.clear();
      saveDraftNow();
      paintLocation();
      return;
    }
    if (action === 'pin-yes') {
      if (!appState.pin) return;
      var confirmLib = mapLib();
      var currentPin = appState.pin;
      var confirmedPin = confirmLib ? confirmLib.pin.confirm(currentPin) : Object.assign({}, currentPin, { verified: true });
      if (!confirmedPin) {
        appState.mapMessage = MESSAGES.F16;
        paintLocation();
        return;
      }
      appState.pin = Object.assign({}, currentPin, confirmedPin);
      saveDraftNow();
      paintLocation();
      announce('Location confirmed.');
      return;
    }
    if (action === 'pin-change') {
      locationLookupId += 1;
      appState.pin = null;
      appState.mapMessage = '';
      appState.placeResults = [];
      var changeResults = env.doc.getElementById('placeResults');
      if (changeResults) changeResults.innerHTML = '';
      if (activeMap && typeof activeMap.clear === 'function') activeMap.clear();
      saveDraftNow();
      paintLocation();
      var typedField = env.doc.getElementById('typed-location');
      if (typedField && typeof typedField.focus === 'function') typedField.focus();
      return;
    }
    if (action === 'pick-place') {
      var idx = Number(el.getAttribute('data-index'));
      var r = appState.placeResults && appState.placeResults[idx];
      if (!r) return;
      placePinResult(r, 'search');
      return;
    }
    if (action === 'read-ref') {
      readReference(appState.complaint);
      return;
    }
    if (action === 'toggle-read') {
      appState.readAloud = !appState.readAloud;
      store.saveSettings({ readAloud: appState.readAloud });
      renderCurrent();
      return;
    }
    if (action === 'clear-data') { clearLocalData(); return; }
  }

  function onViewClick(event) {
    var target = event && event.target;
    if (!target || typeof target.closest !== 'function') return;
    var el = target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action) handleAction(action, el);
  }

  function onViewInput(event) {
    var target = event && event.target;
    if (!target) return;
    var id = target.id;
    if (id === 'transcript') {
      appState.transcript = target.value || '';
      appState.emptyAfterStop = false;
      saveDraftSoon();
      var prep = env.doc.querySelector('[data-action="prepare"]');
      if (prep) prep.disabled = !appState.transcript.trim();
      var emptyNotice = env.doc.getElementById('emptyNotice');
      if (emptyNotice && typeof emptyNotice.remove === 'function') emptyNotice.remove();
      return;
    }
    if (id === 'english') {
      appState.english = target.value || '';
      locationLookupId += 1;
      appState.placeResults = [];
      var complaintResults = env.doc.getElementById('placeResults');
      if (complaintResults) complaintResults.innerHTML = '';
      updateCategoryFromText();
      saveDraftSoon();
      refreshCategory();
      return;
    }
    if (id === 'typed-location') {
      appState.typedLocation = target.value || '';
      appState.mapMessage = '';
      locationLookupId += 1;
      appState.placeResults = [];
      var typedResults = env.doc.getElementById('placeResults');
      if (typedResults) typedResults.innerHTML = '';
      saveDraftSoon();
      paintLocation();
      return;
    }
  }

  function onViewChange(event) {
    var target = event && event.target;
    if (!target) return;
    var id = target.id;
    if (id === 'lang') { setLanguage(target.value); return; }
    if (id === 'category') {
      appState.categoryId = target.value || '';
      appState.categoryManuallySelected = !!appState.categoryId;
      if (appState.categoryId) appState.categoryStatus = 'ok';
      saveDraftSoon();
      refreshCategory();
      return;
    }
    if (id === 'pin-confirm') {
      var lib = mapLib();
      if (!appState.pin) return;
      if (target.checked && lib) {
        var oldPin = appState.pin;
        var confirmed = lib.pin.confirm(oldPin);
        if (!confirmed) {
          target.checked = false;
          appState.mapMessage = MESSAGES.F16;
          paintLocation();
          return;
        }
        appState.pin = Object.assign({}, oldPin, confirmed);
      } else {
        appState.pin = Object.assign({}, appState.pin, { verified: false });
      }
      saveDraftNow();
      paintLocation();
      return;
    }
    if (target.name === 'urgency') {
      appState.urgency = target.value || '';
      saveDraftSoon();
      refreshGate();
      return;
    }
  }

  function onVoice(snap) {
    appState.voice = snap;
    if (suppressVoice) return;
    var here = path();
    if (here === '/listen') {
      if (snap.status === 'listening') {
        var ta = env.doc.getElementById('transcript');
        if (ta) ta.value = snap.final || '';
        var interim = env.doc.getElementById('interim');
        if (interim) interim.textContent = snap.interim || '';
        var status = env.doc.getElementById('listenStatusText');
        if (status) status.textContent = voiceStatusText(appState);
        var dot = env.doc.querySelector('.live-dot');
        if (dot) dot.classList.add('is-live');
        var orb = env.doc.getElementById('orb');
        if (orb) orb.classList.add('is-listening');
        var orbLabel = env.doc.getElementById('orbLabel');
        if (orbLabel) orbLabel.textContent = 'Listening... Tap to stop';
        var hint = env.doc.getElementById('wordHint');
        if (hint) hint.textContent = 'Live';
        if (snap.message) {
          renderCurrent();
          announce(snap.message);
        }
        return;
      }
      if (snap.message || snap.status === 'error') {
        renderCurrent();
        announce(snap.message || MESSAGES.F9);
        return;
      }
      if (snap.status === 'stopped' || snap.status === 'idle') {
        var text = composeText(snap.final, snap.interim);
        if (text.trim() && !appState.transcript.trim()) appState.transcript = text.trim();
        appState.emptyAfterStop = !appState.transcript.trim();
        saveDraftNow();
        renderCurrent();
        return;
      }
      return;
    }
    if (snap.message) renderCurrent();
  }

  /* --------------------------------------------------------------- boot */

  function getWorkingStorage(win) {
    try {
      var s = win.localStorage;
      if (!s) return null;
      var probe = '__cv_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch (e) {
      return null;
    }
  }

  function boot(options) {
    options = options || {};
    var doc = options.document || (typeof document !== 'undefined' ? document : null);
    var win = options.window || (typeof window !== 'undefined' ? window : null);
    if (!doc || !win) return { ok: false, reason: 'no-dom' };

    if (orbArt) { try { orbArt.stop(); } catch (e) { /* ignore */ } }
    orbArt = createOrbArt(win, doc);
    if (voice) {
      try { voice.destroy(); } catch (e) { /* ignore */ }
    }
    destroyMap();
    clearPrepTimers();

    env.win = win;
    env.doc = doc;
    var storage = options.storage !== undefined ? options.storage : getWorkingStorage(win);
    store = createStore({ storage: storage, now: options.now });
    appState = makeState();
    hydrateStoreExtras();
    hydrateDraft();
    spokenFor = null;
    voice = createVoice({
      window: win,
      now: options.now,
      monitorFactory: options.monitorFactory,
      lang: appState.lang,
      onLevel: function (rms) { if (orbArt) orbArt.setLevel(rms); }
    });
    voice.on(onVoice);

    var view = doc.getElementById('view');
    if (view && !view.__cvBound) {
      view.addEventListener('click', onViewClick);
      view.addEventListener('input', onViewInput);
      view.addEventListener('change', onViewChange);
      view.__cvBound = true;
    }
    if (win.addEventListener) win.addEventListener('hashchange', renderCurrent);

    if (!win.location.hash) {
      try { win.location.hash = '#/home'; } catch (e) { /* ignore */ }
    }
    renderCurrent();
    return { ok: true, store: store, state: getState() };
  }

  function getState() {
    return JSON.parse(JSON.stringify({
      lang: appState.lang,
      transcript: appState.transcript,
      english: appState.english,
      categoryId: appState.categoryId,
      categoryStatus: appState.categoryStatus,
      categoryCandidate: appState.categoryCandidate,
      urgency: appState.urgency,
      urgencySuggestion: appState.urgencySuggestion,
      typedLocation: appState.typedLocation,
      pin: appState.pin,
      mapMessage: appState.mapMessage,
      voice: appState.voice,
      draft: appState.draft,
      needsResume: appState.needsResume,
      complaintCount: appState.complaintCount,
      storageBlocked: appState.storageBlocked,
      readAloud: appState.readAloud,
      emptyAfterStop: appState.emptyAfterStop,
      idempotencyKey: appState.idempotencyKey,
      complaint: appState.complaint,
      notice: appState.notice
    }));
  }

  var CV = {
    version: VERSION,
    locales: LOCALES,
    categories: CATEGORIES,
    urgencies: URGENCIES,
    messages: MESSAGES,
    privacy: PRIVACY,
    simulation: SIMULATION,
    keys: KEYS,
    createStore: createStore,
    createMemoryStorage: createMemoryStorage,
    createVoice: createVoice,
    createSilenceDetector: createSilenceDetector,
    createOrbArt: createOrbArt,
    makeState: makeState,
    analyse: analyse,
    categorise: categorise,
    suggestUrgency: suggestUrgency,
    englishCheck: englishCheck,
    expandComplaint: expandComplaint,
    shortWarning: shortWarning,
    shortWarningText: SHORT_WARNING,
    countLatinWords: countLatinWords,
    containsNonLatin: containsNonLatin,
    gate: gate,
    formatReference: formatReference,
    formatCoord: formatCoord,
    round6: round6,
    esc: esc,
    draftHasContent: draftHasContent,
    categoryById: categoryById,
    langName: langName,
    views: views,
    boot: boot,
    getState: getState,
    render: renderCurrent,
    saveDraft: saveDraftNow,
    destroyMap: destroyMap
  };

  if (typeof globalThis !== 'undefined') globalThis.CivicVoice = CV;

  if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById('view')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { boot(); });
    } else {
      boot();
    }
  }
})();
console.log('CivicVoice loaded');
