# CivicVoice — P0

Voice-first civic complaint prototype for Indian municipalities. A citizen speaks (or types) a
problem in one of 12 Indian speech locales, reviews an English complaint, optionally pins a
location, chooses urgency and submits. The result is a locally stored complaint with a reference
number.

**P0 is deliberately local and simulated.** There is no backend, no account, no API key and no
government integration. Department routing, statuses and SLA values are invented for the
prototype and labelled as simulated. Complaint records stay local; a place-name query may be sent
to OpenStreetMap Nominatim to center the map.

## Run it

```bash
cd <project folder>
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly (`file://`) also renders the app, but browsers treat speech and
geolocation permissions differently on `file://`, and the browser speech service often refuses to
start there. Use the local server for voice testing.

No install step. No build step. No dependencies beyond the two CDN files (Leaflet 1.9.4) and the
OpenStreetMap tile service.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Shell, header, `#view`, noscript fallback, CDN + local scripts |
| `style.css` | White-mode design, 440px shell, 158px orb (gradient aura + SVG capsule artwork) |
| `app.js` | Router, state, local analysis, speech controller, storage, views |
| `map.js` | Leaflet map, OSM tiles, Nominatim search, India pin rules |
| `tests/p0.test.js` | Node test suite (DOM, fetch and speech mocks) |
| `README.md` | This file |

## Routes

Hash routes only, so the app works from any static path:

- `#/home` — language choice and the mic orb
- `#/listen` — live interim transcript, editable after stop
- `#/preparing` — local-analysis checklist (Check, Translate, Categorise, Extract, Prepare)
- `#/check` — the Review screen: editable English draft with the original transcript beside it,
  detail sources, category, urgency, map, submit
- `#/portal/:id` — simulated municipal portal (prototype), read-only complaint form
- `#/success` — reference number and read-aloud
- `#/complaint/:id` — the stored complaint record

Unknown routes render a “does not exist” screen. The map instance is destroyed whenever the route
changes.

## Complaint expansion

Fragments are completed into formal English sentences using only the words the citizen supplied,
after cleanup and before the Review screen opens. `pipeline broken in Nagole` becomes
`A pipeline in Nagole is broken and needs inspection and repair.` No location, scale, damage,
impact or headcount is ever added.

Four details are extracted and tagged with their source: **location**, **problem type**,
**duration** and **impact**. A detail the transcript does not contain is shown as
**not provided** — never filled with an assumed value. `answered` is reserved for P1 clarifying
answers and is not produced in P0.

The expanded English text is counted. Under 20 words, the Review screen shows the non-blocking
amber warning “Add more detail to strengthen this complaint” directly under the draft. It never
disables **Confirm & Submit**. Once the citizen edits the draft, expansion is not applied over
their wording again. Hindi and Telugu speech is expanded only when a translator is configured;
in local mode the English text stays as written and F3 explains why.

## Simulated municipal portal

After a successful submit the app opens `#/portal/:id`, titled **Simulated municipal portal
(prototype)**, with the banner “This is a simulation. No government system is contacted.” It shows
title, category, department, location and source, urgency, English text and reference ID as
read-only fields, using this app's own styling — no agency name, logo or colours. **Continue to
confirmation** goes to `#/success`.

## Languages

Speech recognition is requested in the chosen locale. Typing always works, in any script.

`en-IN`, `hi-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `gu-IN`, `bn-IN`, `pa-IN`, `or-IN`,
`ur-IN`.

Browser support for individual locales varies; an unsupported recognition language, an absent
`SpeechRecognition` implementation, an insecure page, denied permission or a missing microphone all
fall back to typing with a specific message (see F1–F18 below).

## Simulation, in plain terms

- Local analysis is rule-based keyword matching plus Unicode script detection. There is no model,
  no translation service and no network call for analysis.
- Categories map to plausible department names and SLA hours. **All of it is simulated.**
- Statuses (“Submitted (simulated)”) and timelines are simulated.
- The success screen always says: *Routing is simulated in this prototype. No government system has
  been contacted.*
- There are no seed complaints, fake activity counters, CAPTCHA or “simulate” buttons. A fresh
  browser starts with zero complaints.

## Local analysis rules

### Category

- Keywords carry weights: strong terms (e.g. `pothole`, `गड्ढा`) are 1.0, weak terms (e.g. `road`,
  `lamp`) are 0.5. Terms across English, transliterated and Indic scripts are included.
- Score ≥ 1 with a unique top category → suggested department + SLA (e.g. Road damage →
  *Municipal Roads & Engineering*, 72h simulated SLA).
- A single weak hit (0.5) → clarification question (“Is this about road damage? Choose a
  category…”), nothing is assigned.
- Zero matches or a tie → uncertain, nothing is assigned. The citizen must choose.
- The citizen can always change the category.

### Urgency

A keyword suggestion (Critical / High / Medium / Low) with a reason is displayed. The radio group is
never pre-selected: the citizen must personally choose, and submit stays disabled until they do.

### English

Local mode cannot translate. Unicode script ranges are used to detect non-English text. Submission
requires at least five Latin-script English words and no Indic/Arabic-script characters. Latin
code-mix such as “Mera road me pothole hai” passes the Latin-script rule. The required message is:

> Non-English translation is not available in local mode. Please type or edit the complaint in
> English above. At least five words of English are required.

## Storage

Everything lives in `localStorage` under the `cv.*` namespace:

| Key | Contents |
| --- | --- |
| `cv.draft` | Current unsent draft, restored on reload |
| `cv.complaints` | Submitted complaint records (English text, reference, category, urgency, location) |
| `cv.refcounter` | `{ year, n }` for the next `GRV-YYYY-NNNNNN` reference |
| `cv.profile` | Chosen speech language |
| `cv.settings` | Read-aloud preference |
| `cv.last` | Last submitted complaint id |

- Typical browser quota is about **5 MB per origin**. This app stores text only; a few hundred
  complaints are far below that. When the quota is exhausted, the app reports F17/F18 instead of
  silently losing data.
- References are allocated from one counter per year and checked against existing records, so they
  stay unique across reloads. Format: `GRV-2026-000001`.
- Duplicate submission protection uses an idempotency key created on Check; retrying the same
  complaint returns the existing reference.
- No audio is recorded or saved. Clearing site data (or **Settings → Clear local data**) removes
  every `cv.*` key.

Privacy statement shown in the app:

> Voice typing uses your browser's speech service. CivicVoice does not save audio. Your complaints
> and profile are stored only in this browser, unencrypted. A place name may be sent to OpenStreetMap
> Nominatim to center the map. Clear local data in Settings if the device is shared.

## Map, OpenStreetMap and Nominatim

- Leaflet 1.9.4 is loaded from cdnjs; tiles come from OpenStreetMap.
- The map is 300px tall and only appears on Check. A single geocoding match places an unverified
  marker; ambiguous matches are listed for the citizen to choose.
- A pin can be placed by automatic complaint-location matching, tapping the map, choosing a
  Nominatim result, or explicitly pressing **Use my location**. Manual search runs only when the
  Search button is pressed, uses `countrycodes=in&limit=5`, and is not an autocomplete.
- Coordinates are rounded to 6 decimals. Coordinates are `null` when there is no pin.
- A typed location is labelled **Unverified text**. A pin is **verified** only after the citizen
  ticks “I confirm this pin is the correct location”, or answers **Yes** to “Is this the right
  place?” after using their device position; moving or removing the pin clears that.
- When Check opens, the map looks up the typed location or the last place phrase in the complaint
  using OpenStreetMap Nominatim. A unique result adds a draggable, unverified marker; multiple
  results require an explicit choice. The marker is centered at zoom 16. A pre-existing pin is
  preserved instead of being replaced by the lookup.
- Valid pin coordinates and their selected place label are saved in the local draft, including
  unconfirmed pins. Only a confirmed pin is included as coordinates in a submitted complaint.
  Dragging or clicking the map updates the draft coordinates immediately; form edits do not clear
  the pin.
- **Use my location** asks the browser for a position only after it is tapped. A confirmed device
  position records `location_source: "gps"`; a confirmed map pin records `"map"`.
- The India check is a bounding box (lat 6.5–37.2, lng 68–97.5) with Sri Lanka excluded. This is
  a prototype approximation: remote border areas and some neighbouring-country points near the
  edge of the box can be misclassified. Pins outside the box are rejected with F16.
- If Leaflet or map tiles fail to load, F10 is shown and the typed location, English draft, urgency
  and submit all keep working. Map errors never throw out of the UI.
- Nominatim asks clients to identify themselves and avoid heavy use. This app performs one automatic
  location lookup when Check opens and manual searches on explicit clicks, showing at most five
  results. Stale responses are ignored. For production, use your own geocoding endpoint
  and comply with the OSM tile usage policy.
- `file://` can block tile requests or CORS. Serve over `http://localhost` for reliable map and
  speech behaviour.

## Error matrix (F1–F18)

| Code | Situation | Behaviour |
| --- | --- | --- |
| F1 | Mic level below 0.04 for 5s | “No sound detected. Are you still there?” Listening continues |
| F2 | Misheard words | Interim text is live; transcript becomes editable after Stop |
| F3 | Non-English text or fewer than five English words | Exact translation message; submit blocked |
| F4 | Empty transcript | “Nothing was captured. Please speak again or type your complaint.” |
| F5 | No SpeechRecognition / unsupported language | “Voice typing isn't supported in this browser. Please type your complaint.” |
| F6 | Insecure page | “Voice typing needs a secure page. Please type your complaint instead.” |
| F7 | Mic permission denied | “Microphone permission was denied… or type your complaint.” |
| F8 | No microphone | “No microphone was found. Please type your complaint.” |
| F9 | Speech network fails after two silent retries | “Speech service is unreachable. Please type your complaint.” |
| F10 | Leaflet/tiles/geocoding network failure | “The map could not load… You can still type the location.” |
| F11 | Duplicate submit | Same idempotency key returns the same reference |
| F12 | Reload with an unsent draft | Draft restored from `cv.draft`; Resume card shown |
| F13 | Category uncertain (0.5 hit, zero or tie) | Clarification, never auto-assigned |
| F14 | Urgency not chosen | Submit disabled until the citizen selects a level |
| F15 | Nominatim returns no place | “No matching place was found in India…” |
| F16 | Pin outside India | “That point is outside India. Choose a location inside India.” |
| F17 | Reference/complaint write fails | “Your complaint could not be saved in this browser. Please try again.” |
| F18 | `localStorage` blocked | Session warning; drafts cannot persist |

## Voice states

The orb reflects the real `SpeechRecognition` lifecycle: `idle → starting → listening → stopped`,
or `error`. Recognition runs with `continuous = true` and `interimResults = true`; it restarts after
an automatic end while listening is still wanted, and network errors trigger two silent restarts
before F9. A separate Web Audio RMS monitor supplies the 5-second silence alert. Changing route or
tapping Stop stops recognition and releases microphone tracks.

The theme is white throughout: page `#FAFAFA`, surfaces `#FFFFFF`, ink `#161616`, muted `#6B6B6B`,
lines `#E6E6E6`, primary `#1D3FBB`, warm highlights `#FDE6CF` with `#A35A1C` text, and a green
`#2E7D5B` for confirmations.

The orb mixes a CSS gradient aura with SVG line artwork: an indigo capsule mic inside an orbit
path with a comet trail, sparks and pulse rings. The trail speed and capsule scale follow the
microphone's live RMS level while listening. The artwork is adapted from the supplied CivicProof
voice sketch and recoloured to the CivicVoice palette.

- Idle: soft four-colour aura — cyan `#32B9F4`, blue `#5798F5`, lavender `#C6B8FF`, pink
  `#F05AAE` — 158px, still capsule, label “Tap to speak”.
- Listening: the aura shifts through cyan/blue, lavender/purple, pink/magenta, red/orange and green;
  the trail orbits the capsule, the capsule breathes with the voice level, and pulse rings expand.
  Label “Listening... Tap to stop”.
- `prefers-reduced-motion` stops the orbit, sparks and rings, keeping a static capsule and the
  listening gradient.

## Tests

```bash
node tests/p0.test.js
```

**Actual result on this build (2026-11-30): 53 passed, 0 failed, 53 total.**

The suite runs in plain Node with no dependencies and mocks the DOM, `SpeechRecognition`, the mic
monitor, `localStorage`, Leaflet and `fetch`. It covers:

- module load, 12 locales, routes and views
- the required question, orb copy, privacy and simulation sentences
- the orb artwork (capsule, orbit track, comet trail, sparks) and its mount/setLevel API
- every F1–F18 message, with the specified copies verbatim
- unsupported browser, insecure page, permission denial, missing mic, network retries, silence,
  interim/final results, stop and cleanup
- typing, empty capture, translation detection and the five-word English gate
- category suggestion, weak/zero/tie uncertainty, urgency suggestion and selection gate
- disabled submit until valid, then enabled
- idempotency and 1,000 unique `GRV-YYYY-NNNNNN` references (year rollover included)
- draft persistence and recovery, blocked storage
- India bounds, six-decimal rounding, pin persistence and dragging, ambiguous geocoding, map
  failures, stale-result handling and escaping
- success copy exactly once, complaint detail, no seeds
- all three JavaScript files pass `node --check`

Not covered by the automated suite: real microphone input, real browser speech recognition quality,
live OSM tile loading, and visual rendering in a specific browser. Those need a manual check in the
target browser.

## Phases

- **P0 (this delivery):** voice/typing intake, 12 locales, local analysis, gated submission,
  references, draft recovery, optional map, success and complaint detail. Stopped here awaiting
  approval.
- **P1 (not built):** complaint list, settings as a full screen, richer status timeline and any
  other follow-on scope.

No P1 features are stubbed in or hidden behind flags.

## Known limits

- Keyword analysis is English/transliteration heavy; unusual phrasing may be “uncertain” and asks
  the citizen to choose. That is intentional — it never guesses.
- Speech recognition itself is provided by the browser and may send audio to that browser's speech
  service; CivicVoice saves none.
- Only the current browser profile can see complaints. There is no sync.
- Nominatim and OSM are third-party services; availability, quotas and usage policies apply.
- The India boundary check is approximate (see above).
