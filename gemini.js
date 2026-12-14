/* CivicVoice — Gemini translation helper.
   Browser SpeechRecognition turns speech into text; Gemini turns that text into
   a clear English complaint. No audio is uploaded. */
(function () {
  'use strict';

  var DEFAULT_MODEL = 'gemini-2.5-flash';
  var ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';

  var SYSTEM_PROMPT = [
    'You translate Indian civic complaints into plain, formal English.',
    'Keep the meaning exactly. Do not add, guess or invent any location, duration,',
    'impact, headcount, damage, department or urgency that was not stated.',
    'Keep place names and proper nouns, written in Latin script.',
    'If the text is already English, only fix obvious grammar and punctuation.',
    'Reply with JSON only. Use empty strings for details that were not stated.'
  ].join(' ');

  function stripFences(text) {
    return String(text || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }

  function responseText(data) {
    var candidates = data && data.candidates;
    if (!Array.isArray(candidates) || !candidates.length) return '';
    var parts = candidates[0] && candidates[0].content && candidates[0].content.parts;
    if (!Array.isArray(parts)) return '';
    return parts.map(function (p) { return p && typeof p.text === 'string' ? p.text : ''; }).join('');
  }

  function errorMessage(res, body) {
    var detail = '';
    if (body && body.error && body.error.message) detail = String(body.error.message);
    else if (body && Array.isArray(body.error) && body.error[0] && body.error[0].message) detail = String(body.error[0].message);
    if (!detail && typeof body === 'string') detail = body.trim().slice(0, 300);
    return 'Gemini request failed (' + res.status + (detail ? '): ' + detail : ')');
  }

  function translate(input) {
    input = input || {};
    var text = String(input.text || '').trim();
    var apiKey = String(input.apiKey || '').trim();
    var model = String(input.model || DEFAULT_MODEL).replace(/^models\//, '').trim() || DEFAULT_MODEL;

    if (!text) return Promise.resolve({ ok: false, code: 'empty', message: 'There is no text to translate.' });
    if (!apiKey) return Promise.resolve({ ok: false, code: 'no-key', message: 'No Gemini API key is configured.' });

    var fetchImpl = typeof input.fetch === 'function' ? input.fetch
      : (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function' ? globalThis.fetch : null);
    if (!fetchImpl) return Promise.resolve({ ok: false, code: 'no-fetch', message: 'This browser has no fetch API.' });

    var body = {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{
        role: 'user',
        parts: [{
          text: 'Spoken language: ' + (input.langName || input.lang || 'unknown') + '\nCitizen said: ' + text
        }]
      }],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            english: { type: 'STRING', description: 'The English complaint, with no invented facts.' },
            location: { type: 'STRING', description: 'Place stated by the citizen, or empty.' },
            duration: { type: 'STRING', description: 'Duration stated by the citizen, or empty.' },
            impact: { type: 'STRING', description: 'Impact stated by the citizen, or empty.' }
          },
          required: ['english']
        }
      }
    };

    return fetchImpl(ENDPOINT + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      return Promise.resolve(res.json ? res.json() : null).then(function (data) {
        if (!res.ok) throw new Error(errorMessage(res, data));
        return data;
      });
    }).then(function (data) {
      var raw = stripFences(responseText(data));
      var parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        throw new Error('Gemini returned text that was not valid JSON.');
      }
      var english = String((parsed && parsed.english) || '').replace(/\s+/g, ' ').trim();
      if (!english) throw new Error('Gemini returned an empty translation.');
      return {
        ok: true,
        english: english,
        details: {
          location: String(parsed.location || '').trim(),
          duration: String(parsed.duration || '').trim(),
          impact: String(parsed.impact || '').trim()
        },
        model: model
      };
    }).catch(function (err) {
      return { ok: false, code: 'error', message: err && err.message ? String(err.message) : String(err) };
    });
  }

  var CVGemini = {
    defaultModel: DEFAULT_MODEL,
    systemPrompt: SYSTEM_PROMPT,
    translate: translate
  };

  if (typeof globalThis !== 'undefined') globalThis.CVGemini = CVGemini;
})();
