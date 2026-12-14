/* CivicVoice map module — Leaflet + OpenStreetMap + Nominatim. */
(function (global) {
  'use strict';

  var INDIA = { minLat: 6.5, maxLat: 37.2, minLng: 68.0, maxLng: 97.5 };
  var SRI_LANKA = { minLat: 5.8, maxLat: 9.85, minLng: 79.5, maxLng: 82.0 };
  var NOMINATIM = 'https://nominatim.openstreetmap.org/search';

  function insideIndia(lat, lng) {
    var la = Number(lat);
    var ln = Number(lng);
    if (!isFinite(la) || !isFinite(ln)) return false;
    if (la < INDIA.minLat || la > INDIA.maxLat || ln < INDIA.minLng || ln > INDIA.maxLng) return false;
    if (la >= SRI_LANKA.minLat && la <= SRI_LANKA.maxLat && ln >= SRI_LANKA.minLng && ln <= SRI_LANKA.maxLng) return false;
    return true;
  }

  function round6(n) {
    return Math.round(Number(n) * 1e6) / 1e6;
  }

  function formatCoord(n) {
    return Number(n).toFixed(6);
  }

  function makePin(lat, lng) {
    return { lat: round6(lat), lng: round6(lng), verified: false };
  }

  var pin = {
    place: function (current, lat, lng) {
      if (!isFinite(Number(lat)) || !isFinite(Number(lng))) {
        return { ok: false, reason: 'invalid', pin: current || null };
      }
      if (!insideIndia(lat, lng)) {
        return { ok: false, reason: 'outside', pin: current || null };
      }
      return { ok: true, pin: makePin(lat, lng) };
    },
    confirm: function (current) {
      if (!current || !insideIndia(current.lat, current.lng)) return null;
      return { lat: round6(current.lat), lng: round6(current.lng), verified: true };
    },
    unconfirm: function (current) {
      if (!current) return null;
      return { lat: round6(current.lat), lng: round6(current.lng), verified: false };
    },
    clear: function () {
      return null;
    },
    isVerified: function (current) {
      return !!(current && current.verified);
    }
  };

  function pinSvg() {
    return '<svg viewBox="0 0 30 42" width="30" height="42" aria-hidden="true" focusable="false">' +
      '<path d="M15 1.5c-7.2 0-13 5.7-13 12.8 0 9.6 13 25.4 13 25.4s13-15.8 13-25.4C28 7.2 22.2 1.5 15 1.5z" fill="#1d3fbb" stroke="#fff" stroke-width="2"></path>' +
      '<circle cx="15" cy="14" r="4.6" fill="#fff"></circle></svg>';
  }

  function leafletLib(opts) {
    if (opts && opts.L) return opts.L;
    if (typeof global.L !== 'undefined') return global.L;
    return null;
  }

  function create(opts) {
    opts = opts || {};
    var L = leafletLib(opts);
    if (!L || !opts.container) return null;
    var map = null;
    var marker = null;
    var failed = false;
    try {
      map = L.map(opts.container, {
        zoomControl: true,
        attributionControl: true,
        minZoom: 4,
        maxZoom: 18
      }).setView([22.6, 79.5], 4);

      var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });
      tiles.on('tileerror', function () {
        if (failed) return;
        failed = true;
        if (typeof opts.onFail === 'function') opts.onFail();
      });
      tiles.addTo(map);

      function pinIcon() {
        return L.divIcon({
          className: 'cv-pin',
          html: pinSvg(),
          iconSize: [30, 42],
          iconAnchor: [15, 40]
        });
      }

      function setMarker(lat, lng) {
        var latitude = round6(lat);
        var longitude = round6(lng);
        if (!insideIndia(latitude, longitude)) return false;
        if (!marker) {
          marker = L.marker([latitude, longitude], { draggable: true, icon: pinIcon(), keyboard: false }).addTo(map);
          marker.on('dragend', function () {
            var ll = marker.getLatLng();
            if (!insideIndia(ll.lat, ll.lng)) {
              if (marker.__last) marker.setLatLng(marker.__last);
              if (typeof opts.onPin === 'function') opts.onPin(ll.lat, ll.lng);
              return;
            }
            var snapped = [round6(ll.lat), round6(ll.lng)];
            marker.setLatLng(snapped);
            marker.__last = snapped;
            if (typeof opts.onPin === 'function') opts.onPin(snapped[0], snapped[1]);
          });
        } else {
          marker.setLatLng([latitude, longitude]);
        }
        marker.__last = [latitude, longitude];
        return true;
      }

      map.on('click', function (e) {
        var lat = e.latlng.lat;
        var lng = e.latlng.lng;
        if (!insideIndia(lat, lng)) {
          if (typeof opts.onPin === 'function') opts.onPin(lat, lng);
          return;
        }
        if (!setMarker(lat, lng)) return;
        if (typeof opts.onPin === 'function') opts.onPin(round6(lat), round6(lng));
      });

      if (isFinite(opts.lat) && isFinite(opts.lng) && insideIndia(opts.lat, opts.lng)) {
        setMarker(Number(opts.lat), Number(opts.lng));
        map.setView([Number(opts.lat), Number(opts.lng)], 16);
      }

      var instance = {
        show: function (lat, lng) {
          var latitude = round6(lat);
          var longitude = round6(lng);
          if (!setMarker(latitude, longitude)) return false;
          try { map.setView([latitude, longitude], 16); } catch (e) { /* ignore */ }
          return true;
        },
        focus: function (lat, lng) {
          if (!isFinite(lat) || !isFinite(lng) || !insideIndia(lat, lng)) return;
          try { map.setView([Number(lat), Number(lng)], 16); } catch (e) { /* ignore */ }
        },
        clear: function () {
          if (marker) {
            try { map.removeLayer(marker); } catch (e) { /* ignore */ }
            marker = null;
          }
        },
        getMap: function () { return map; },
        insideIndia: insideIndia,
        destroy: function () {
          try { map.remove(); } catch (e) { /* ignore */ }
          map = null;
          marker = null;
        }
      };

      var mapRef = map;
      try {
        setTimeout(function () {
          try { mapRef.invalidateSize(); } catch (e) { /* ignore */ }
        }, 60);
      } catch (e) { /* ignore */ }
      return instance;
    } catch (e) {
      try { if (map) map.remove(); } catch (e2) { /* ignore */ }
      if (typeof opts.onFail === 'function') opts.onFail();
      return null;
    }
  }

  function geocode(query, opts) {
    opts = opts || {};
    var q = String(query == null ? '' : query).trim();
    var resultsEmpty = { ok: false, reason: 'empty', results: [] };
    if (q.length < 3) return Promise.resolve({ ok: false, reason: 'invalid', results: [] });
    var fetcher = opts.fetch;
    if (typeof fetcher !== 'function') {
      if (typeof global.fetch === 'function') fetcher = global.fetch;
      else return Promise.resolve({ ok: false, reason: 'network', results: [] });
    }
    var url = NOMINATIM + '?format=jsonv2&limit=5&countrycodes=in&q=' + encodeURIComponent(q);
    return Promise.resolve()
      .then(function () {
        return fetcher(url, { headers: { Accept: 'application/json' } });
      })
      .then(function (res) {
        if (!res || !res.ok) throw new Error('http');
        return res.json();
      })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return resultsEmpty;
        var mapped = list
          .filter(function (item) {
            if (!item || item.lat == null || item.lon == null || item.lat === '' || item.lon === '') return false;
            var lat = Number(item.lat);
            var lng = Number(item.lon);
            return isFinite(lat) && isFinite(lng) && insideIndia(lat, lng);
          })
          .slice(0, 5)
          .map(function (item) {
            return {
              name: String(item.display_name || item.name || ''),
              lat: round6(Number(item.lat)),
              lng: round6(Number(item.lon))
            };
          });
        if (!mapped.length) return resultsEmpty;
        return { ok: true, results: mapped };
      })
      .catch(function () {
        return { ok: false, reason: 'network', results: [] };
      });
  }

  global.CVMap = {
    INDIA: INDIA,
    NOMINATIM: NOMINATIM,
    insideIndia: insideIndia,
    round6: round6,
    formatCoord: formatCoord,
    pin: pin,
    create: create,
    geocode: geocode
  };
})(typeof window !== 'undefined' ? window : globalThis);
