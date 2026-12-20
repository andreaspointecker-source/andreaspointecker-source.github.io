/* Beatmaster - Indie: reine Hilfsfunktionen fuer den Doppel-Song-Check.
 * Wird von assets/js/indie.js geladen (window.IndieCore) und ist per
 * `require()` in node --test testbar.
 *
 * Die eigentliche Duplikat-Pruefung macht die RPC public.indie_song_check
 * (Migration 006_indie_duplicates.sql). normalizeName() muss mit der
 * SQL-Funktion public.indie_norm_text und mit src/utils/indieDedupe.js
 * (App) identisch sein.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.IndieCore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DUPLICATE_TRACK_CONSTRAINT = 'indie_submissions_apple_track_id_key';

  /**
   * Track-ID aus einem Apple-Music-Link.
   * - ?i=<id> hat Vorrang (Album-Link mit Track-Auswahl)
   * - sonst NUR /song/<slug>/<id> bzw. /song/<id>
   * - Album-IDs (/album/<slug>/<id>) werden NIE als Track-ID verwendet.
   * Gleiche Regeln wie src/utils/appleMusic.js (App) und SQL
   * public.indie_extract_apple_track_id.
   */
  function parseTrackId(link) {
    if (!link || typeof link !== 'string') return null;
    var trimmed = link.trim();
    if (!trimmed) return null;
    var q = trimmed.match(/[?&]i=(\d+)/);
    if (q) return q[1];
    var noQuery = trimmed.split(/[?#]/)[0];
    var m = noQuery.match(/\/song\/(?:[^/]+\/)?(\d+)\/?$/i);
    return m ? m[1] : null;
  }

  /**
   * Namens-Normalisierung: NFKD -> Diakritika entfernen -> lowercase ->
   * ESZETT -> "ss" -> Satzzeichen/Symbole entfernen -> Whitespace kollabieren
   * -> trim. Muss zu public.indie_norm_text (SQL) passen.
   */
  function normalizeName(input) {
    if (typeof input !== 'string') return '';
    return input
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\u00df/g, 'ss')
      .replace(/[^\p{L}\p{N}\s]+/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** 23505 vom partiellen Unique-Index auf apple_track_id? */
  function isDuplicateTrackError(err) {
    if (!err || typeof err !== 'object') return false;
    if (String(err.code || '') !== '23505') return false;
    var text = [err.message, err.details, err.constraint].map(function (v) { return String(v || ''); }).join(' ');
    return text.indexOf(DUPLICATE_TRACK_CONSTRAINT) !== -1;
  }

  /**
   * Fehler -> i18n-Key. 23505: neuer Unique-Index auf apple_track_id ->
   * 'errorDuplicate' (Duplikat-Info), jeder andere 23505 -> generisch.
   * (Es gibt keinen Unique-Index auf email/link mehr; der alte "mit dieser
   * E-Mail"-Text war toter Code.)
   */
  function classifyError(err, isOnline) {
    var msg = String((err && err.message) || err || '');
    if (err && err.code === '23505') {
      return isDuplicateTrackError(err) ? 'errorDuplicate' : 'errorMsg';
    }
    if (isOnline === false || /failed to fetch|networkerror|network request failed|load failed/i.test(msg)) {
      return 'errorOffline';
    }
    return 'errorMsg';
  }

  return {
    DUPLICATE_TRACK_CONSTRAINT: DUPLICATE_TRACK_CONSTRAINT,
    parseTrackId: parseTrackId,
    normalizeName: normalizeName,
    isDuplicateTrackError: isDuplicateTrackError,
    classifyError: classifyError
  };
});
