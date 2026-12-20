/* Beatmaster - Indie Spotlight Einreichung (4-Schritt-Wizard)
 * Supabase-Pfad unverändert: createClient(URL, ANON) und
 * .from('indie_submissions').insert({artist,title,year,genre,link,email,legal_accepted,quiz}) OHNE .select().
 */
(function () {
  'use strict';

  var SB_URL = 'https://mynostcmgbjjydtplhxq.supabase.co';
  var SB_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im15bm9zdGNtZ2JqanlkdHBsaHhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyNDk5OTEsImV4cCI6MjEwMjgyNTk5MX0.OPHTgBq4peSe6Vrpwq1uiwBuRQ6wE8RqIbKOdsx1Cuk';

  var TOTAL_STEPS = 4;
  var DRAFT_KEY = 'beatmaster.indie.draft.v1';
  var DRAFT_MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 Tage
  var MIN_FILL_MS = 3000; // Zeitfalle
  var MAX_YEAR = new Date().getFullYear();
  var ALLOWED_SRC = ['nav', 'hero', 'section', 'band', 'footer'];

  // Reine Helfer (Track-ID, Normalisierung, 23505-Mapping) aus indie-core.js
  var IndieCore = window.IndieCore || {
    parseTrackId: function () { return null; },
    normalizeName: function () { return ''; },
    classifyError: function () { return 'errorMsg'; }
  };

  // ---------------------------------------------------------------- i18n
  var translations = {
    de: {
      title: "Indie Spotlight",
      subtitle: "Reiche deinen Song ein und werde Teil des nächsten Updates!",
      introTitle: "Warum Indie Spotlight?",
      introP1: "Beatmaster ist mehr als nur ein Musik-Quiz – es ist eine Plattform für echte Musikliebhaber. Wir glauben, dass großartige Musik nicht immer in den Charts stehen muss, um gehört zu werden.",
      introP2: "Mit dem \"Indie Spotlight\" möchten wir aufstrebenden Künstlern eine kostenlose Bühne bieten. Eure Songs werden direkt in unser Spiel integriert, wo tausende Spieler sie durch genaues Hinhören, Textinterpretation und das Erspüren des Vibes entdecken können. Präsentiere deine Musik einer Community, die wirklich zuhört!",
      wizardTitle: "Song einreichen",
      noscript: "Für das Einreichungsformular wird JavaScript benötigt.",
      stepLabel: "Schritt {n}/{total}",
      step1Title: "Dein Song",
      step2Title: "Details",
      step3Title: "Quiz-Baukasten",
      step4Title: "Rechte & Absenden",
      step1Desc: "Füge den Apple-Music-Link ein. Künstler, Titel, Jahr und Genre füllen wir wenn möglich automatisch vor.",
      step2Desc: "Noch ein paar Eckdaten zu deinem Song und wie wir dich erreichen.",
      step4Desc: "Fast geschafft. Bitte bestätige noch die Rechte an deinem Song.",
      artistLabel: "Künstlername *",
      songLabel: "Songtitel *",
      yearLabel: "Erscheinungsjahr *",
      genreLabel: "Genre *",
      genrePlaceholder: "z.B. Indie Pop, Rock...",
      linkLabel: "Apple Music Link (Für Audio-Preview) *",
      emailLabel: "E-Mail für Rückfragen *",
      lookupOk: "Daten aus Apple Music übernommen. Bitte kurz prüfen.",
      dupPending: "Dieser Song wurde bereits eingereicht und wird gerade geprüft.",
      dupApproved: "Dieser Song ist bereits im Indie-Corner verfügbar.",
      quizBuilderDesc: "Mache das Raten für die Spieler noch spannender! Trage hier individuelle Fakten zu deinem Song ein. Die richtigen Antworten sind Pflichtfelder. Die falschen Antworten sind rein optional – wenn du sie leer lässt, generiert unser System automatisch passende Alternativen.",
      q1Title: "Kategorie 1: Heimat-Check",
      q1Question: "Aus welcher Stadt oder Region stammt dieser Act? *",
      q2Title: "Kategorie 2: Vibe & Setup",
      q2Question: "Für welche Situation passt dieser Song laut Künstler am besten? *",
      q3Title: "Kategorie 3: Insider & Fun-Fact",
      q3Question: "Welcher skurrile Fakt verbirgt sich hinter diesem Song? *",
      q4Title: "Kategorie 4: Die lyrische Botschaft",
      q4Question: "Welches sehr persönliche Thema verarbeitet der Künstler hier? *",
      q1CorrectPlaceholder: "Richtige Antwort (z.B. Berlin) *",
      q2CorrectPlaceholder: "Richtige Antwort (z.B. Für eine nächtliche Autofahrt) *",
      qCorrectPlaceholder: "Richtige Antwort *",
      wrongToggle: "Falsche Antworten (Optional)",
      qWrong1Placeholder: "Falsche Antwort 1 (Optional)",
      qWrong2Placeholder: "Falsche Antwort 2 (Optional)",
      qWrong3Placeholder: "Falsche Antwort 3 (Optional)",
      legalText: "Ich bin der Urheber / Rechteinhaber und erlaube Beatmaster, die 30-Sekunden-Preview dieses Songs kostenlos im Rahmen des Spiels zu verwenden.",
      privacyPre: "Hinweise zur Verarbeitung deiner Daten, auch deiner E-Mail-Adresse, findest du in der",
      privacyLink: "Datenschutzerklärung",
      backBtn: "Zurück",
      nextBtn: "Weiter",
      submitBtn: "Song einreichen",
      submitting: "Wird gesendet …",
      draftRestored: "Entwurf wiederhergestellt.",
      draftEmailNote: "Deine E-Mail-Adresse wird nicht gespeichert.",
      draftDiscard: "verwerfen",
      thanksTitle: "Song eingereicht!",
      successMsg: "Danke! Dein Song wurde erfolgreich eingereicht. Wir melden uns!",
      shareBtn: "Mit Freunden teilen",
      shareText: "Reiche deinen Song beim Beatmaster Indie Spotlight ein!",
      shareCopied: "Link kopiert.",
      shareFailed: "Link konnte nicht kopiert werden.",
      appCta: "Hol dir die App und spiel mit:",
      backHome: "Zurück zur Startseite",
      errorMsg: "Fehler beim Senden. Bitte versuche es später noch einmal.",
      errorOffline: "Keine Internetverbindung. Bitte prüfe deine Verbindung und versuche es erneut.",
      errorDuplicate: "Dieser Song wurde bereits eingereicht oder ist schon im Indie-Corner verfügbar.",
      errRequired: "Bitte dieses Feld ausfüllen.",
      errYear: "Bitte ein gültiges Erscheinungsjahr zwischen 1900 und {max} angeben.",
      errLink: "Bitte einen gültigen Apple Music Link (music.apple.com) angeben.",
      errEmail: "Bitte eine gültige E-Mail-Adresse angeben.",
      errAnswer: "Bitte die richtige Antwort ausfüllen.",
      errLegal: "Bitte die rechtliche Bestätigung anhaken."
    },
    en: {
      title: "Indie Spotlight",
      subtitle: "Submit your song and become part of the next update!",
      introTitle: "Why Indie Spotlight?",
      introP1: "Beatmaster is more than just a music quiz – it's a platform for true music lovers. We believe great music doesn't always have to be in the charts to be heard.",
      introP2: "With the \"Indie Spotlight\", we want to give emerging artists a free stage. Your songs will be integrated directly into our game, where thousands of players can discover them by listening closely, interpreting lyrics, and feeling the vibe. Showcase your music to a community that really listens!",
      wizardTitle: "Submit a song",
      noscript: "JavaScript is required for the submission form.",
      stepLabel: "Step {n}/{total}",
      step1Title: "Your song",
      step2Title: "Details",
      step3Title: "Quiz Builder",
      step4Title: "Rights & Submit",
      step1Desc: "Paste the Apple Music link. We'll try to pre-fill artist, title, year and genre for you.",
      step2Desc: "A few more details about your song and how to reach you.",
      step4Desc: "Almost done. Please confirm the rights to your song.",
      artistLabel: "Artist Name *",
      songLabel: "Song Title *",
      yearLabel: "Release Year *",
      genreLabel: "Genre *",
      genrePlaceholder: "e.g. Indie Pop, Rock...",
      linkLabel: "Apple Music Link (For Audio Preview) *",
      emailLabel: "Contact Email *",
      lookupOk: "Details imported from Apple Music. Please double-check them.",
      dupPending: "This song has already been submitted and is being reviewed.",
      dupApproved: "This song is already live in the Indie Corner.",
      quizBuilderDesc: "Make guessing even more exciting for players! Enter individual facts about your song here. The correct answers are required. The wrong answers are completely optional – if you leave them empty, our system will automatically generate fitting alternatives.",
      q1Title: "Category 1: Hometown Check",
      q1Question: "From which city or region does this act originate? *",
      q2Title: "Category 2: Vibe & Setup",
      q2Question: "For what situation does this song fit best according to the artist? *",
      q3Title: "Category 3: Insider & Fun Fact",
      q3Question: "What bizarre fact is hidden behind this song? *",
      q4Title: "Category 4: Lyrical Message",
      q4Question: "What very personal topic does the artist process here? *",
      q1CorrectPlaceholder: "Correct Answer (e.g. Berlin) *",
      q2CorrectPlaceholder: "Correct Answer (e.g. For a late-night drive) *",
      qCorrectPlaceholder: "Correct Answer *",
      wrongToggle: "Wrong answers (Optional)",
      qWrong1Placeholder: "Wrong Answer 1 (Optional)",
      qWrong2Placeholder: "Wrong Answer 2 (Optional)",
      qWrong3Placeholder: "Wrong Answer 3 (Optional)",
      legalText: "I am the creator / copyright holder and allow Beatmaster to use the 30-second preview of this song for free within the game.",
      privacyPre: "Information on how your data, including your email address, is processed can be found in the",
      privacyLink: "Privacy Policy",
      backBtn: "Back",
      nextBtn: "Next",
      submitBtn: "Submit Song",
      submitting: "Sending …",
      draftRestored: "Draft restored.",
      draftEmailNote: "Your email address is not saved.",
      draftDiscard: "discard",
      thanksTitle: "Song submitted!",
      successMsg: "Thanks! Your song has been submitted successfully. We'll be in touch!",
      shareBtn: "Share with friends",
      shareText: "Submit your song to the Beatmaster Indie Spotlight!",
      shareCopied: "Link copied.",
      shareFailed: "Could not copy the link.",
      appCta: "Get the app and play along:",
      backHome: "Back to home",
      errorMsg: "Error submitting. Please try again later.",
      errorOffline: "No internet connection. Please check your connection and try again.",
      errorDuplicate: "This song has already been submitted or is already live in the Indie Corner.",
      errRequired: "Please fill in this field.",
      errYear: "Please enter a valid release year between 1900 and {max}.",
      errLink: "Please enter a valid Apple Music link (music.apple.com).",
      errEmail: "Please enter a valid email address.",
      errAnswer: "Please fill in the correct answer.",
      errLegal: "Please tick the legal confirmation."
    }
  };

  var currentLang = 'de';

  function t(key, vars) {
    var dict = translations[currentLang] || translations.de;
    var s = dict[key] != null ? dict[key] : translations.de[key];
    if (s == null) return '';
    vars = vars || {};
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }

  // ---------------------------------------------------------------- DOM
  var $ = function (id) { return document.getElementById(id); };
  var wizard = $('wizard');
  var wizardBody = $('wizardBody');
  var form = $('indieForm');
  var steps = Array.prototype.slice.call(form.querySelectorAll('.wizard-step'));
  var btnBack = $('btnBack');
  var btnNext = $('btnNext');
  var btnSubmit = $('btnSubmit');
  var statusEl = $('formStatus');
  var stepLabel = $('stepLabel');
  var stepName = $('stepName');
  var progressBar = $('progressBar');
  var draftNotice = $('draftNotice');
  var lookupHint = $('lookupHint');
  var danke = $('danke');
  var introBlock = document.querySelector('.intro-text');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var currentStep = 1;
  var pageLoadedAt = Date.now();
  var busy = false;
  var statusKey = null;

  // ?src=... nur lesen und in sessionStorage ablegen. Wird NICHT an Supabase gesendet (Schema bleibt).
  try {
    var src = new URLSearchParams(window.location.search).get('src');
    if (src && ALLOWED_SRC.indexOf(src) !== -1) sessionStorage.setItem('bm_src', src);
  } catch (e) { /* ignorieren */ }

  document.getElementById('releaseYear').max = MAX_YEAR;

  // ---------------------------------------------------------------- Helpers
  function getVal(id) { return $(id).value.trim(); }

  function isAppleMusicLink(value) {
    try {
      var u = new URL(value);
      var host = u.hostname.toLowerCase();
      return u.protocol === 'https:' && (host === 'music.apple.com' || host.slice(-10) === '.apple.com');
    } catch (e) {
      return false;
    }
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // ---------------------------------------------------------------- Fehleranzeige
  function setFieldError(id, key) {
    var input = $(id);
    var box = $('err-' + id);
    if (!box) return;
    if (key) {
      box.dataset.errKey = key;
      box.textContent = t(key, { max: MAX_YEAR });
      input.setAttribute('aria-invalid', 'true');
    } else {
      delete box.dataset.errKey;
      box.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  function setStatus(key) {
    statusKey = key;
    statusEl.textContent = key ? t(key) : '';
  }

  function rerenderMessages() {
    form.querySelectorAll('.field-error').forEach(function (box) {
      if (box.dataset.errKey) box.textContent = t(box.dataset.errKey, { max: MAX_YEAR });
    });
    if (statusKey) statusEl.textContent = t(statusKey);
    updateProgress();
    if (busy) btnSubmit.textContent = t('submitting');
  }

  // ---------------------------------------------------------------- Validierung pro Schritt
  // Rückgabe: Liste { id, key } der Fehler dieses Schritts (in DOM-Reihenfolge)
  function validateStep(n) {
    var errors = [];
    function req(id) { if (!getVal(id)) errors.push({ id: id, key: 'errRequired' }); }

    if (n === 1) {
      if (!isAppleMusicLink(getVal('streamingLink'))) errors.push({ id: 'streamingLink', key: 'errLink' });
      req('artistName');
      req('songTitle');
    } else if (n === 2) {
      var yearStr = getVal('releaseYear');
      var yearNum = parseInt(yearStr, 10);
      if (!/^\d{4}$/.test(yearStr) || yearNum < 1900 || yearNum > MAX_YEAR) errors.push({ id: 'releaseYear', key: 'errYear' });
      req('genre');
      if (!EMAIL_RE.test(getVal('contactEmail'))) errors.push({ id: 'contactEmail', key: 'errEmail' });
    } else if (n === 3) {
      ['q1Correct', 'q2Correct', 'q3Correct', 'q4Correct'].forEach(function (id) {
        if (!getVal(id)) errors.push({ id: id, key: 'errAnswer' });
      });
    } else if (n === 4) {
      if (!$('legalCheckbox').checked) errors.push({ id: 'legalCheckbox', key: 'errLegal' });
    }
    return errors;
  }

  function stepFieldIds(n) {
    var step = steps[n - 1];
    return Array.prototype.slice.call(step.querySelectorAll('[aria-describedby*="err-"]')).map(function (el) { return el.id; });
  }

  // Fehler eines Schritts anzeigen. Gibt true zurück, wenn der Schritt gültig ist.
  function checkStep(n, focusFirst) {
    var errors = validateStep(n);
    stepFieldIds(n).forEach(function (id) { setFieldError(id, null); });
    errors.forEach(function (e) { setFieldError(e.id, e.key); });
    if (errors.length && focusFirst) {
      var el = $(errors[0].id);
      // Optionale Antworten liegen in <details>, richtige Antworten nicht - Fokus direkt setzen
      el.focus();
    }
    return errors.length === 0;
  }

  // ---------------------------------------------------------------- Wizard-Navigation
  function updateProgress() {
    var label = t('stepLabel', { n: currentStep, total: TOTAL_STEPS });
    stepLabel.textContent = label;
    stepName.textContent = t('step' + currentStep + 'Title');
    progressBar.setAttribute('aria-valuenow', String(currentStep));
    progressBar.setAttribute('aria-valuetext', label);
    wizard.dataset.step = String(currentStep);
  }

  function showStep(n, opts) {
    opts = opts || {};
    currentStep = Math.max(1, Math.min(TOTAL_STEPS, n));
    steps.forEach(function (s, i) { s.hidden = (i + 1) !== currentStep; });
    btnBack.hidden = currentStep === 1;
    btnNext.hidden = currentStep === TOTAL_STEPS;
    btnSubmit.hidden = currentStep !== TOTAL_STEPS;
    setStatus(null);
    updateProgress();
    if (opts.focus !== false) {
      var heading = steps[currentStep - 1].querySelector('h2');
      heading.focus({ preventScroll: true });
      wizard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function goNext() {
    if (!checkStep(currentStep, true)) return;
    if (currentStep === 1) {
      // Schritt 1 -> 2: vor dem Wechsel noch den Doppel-Song-Check abfragen
      var stepAtClick = currentStep;
      checkSongDuplicate().then(function (state) {
        if (currentStep !== stepAtClick) return;
        if (state === 'pending' || state === 'approved') {
          showDupHint(state); // Hinweis in #lookupHint; Schritt bleibt offen, Absenden blockiert
          lookupHint.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        showStep(2);
        saveDraftNow();
      });
      return;
    }
    showStep(currentStep + 1);
    saveDraftNow();
  }

  function goBack() {
    if (currentStep > 1) showStep(currentStep - 1);
  }

  btnNext.addEventListener('click', goNext);
  btnBack.addEventListener('click', goBack);

  // Live: Fehler eines Feldes verschwinden beim Tippen
  form.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id && $('err-' + id) && $('err-' + id).dataset.errKey) setFieldError(id, null);
  });
  form.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id && $('err-' + id) && $('err-' + id).dataset.errKey) setFieldError(id, null);
  });

  // ---------------------------------------------------------------- Prefill aus iTunes Lookup
  var lookupSeq = 0;
  var lastLookupId = null;
  var autoFields = ['artistName', 'songTitle', 'releaseYear', 'genre'];

  autoFields.forEach(function (id) {
    $(id).addEventListener('input', function (e) {
      if (e.isTrusted) $(id).dataset.auto = '0';
    });
  });

  // Einheitliche Regeln (wie App/SQL): ?i= bevorzugt, sonst nur /song/<slug>/<id>;
  // Album-IDs gelten nie als Track-ID.
  function parseTrackId(link) {
    return IndieCore.parseTrackId(link);
  }

  function setAuto(id, value) {
    var el = $(id);
    if (value == null || value === '') return false;
    if (el.value.trim() === '' || el.dataset.auto === '1') {
      el.value = String(value);
      el.dataset.auto = '1';
      setFieldError(id, null);
      return true;
    }
    return false;
  }

  function lookupTrack() {
    var link = getVal('streamingLink');
    if (!isAppleMusicLink(link)) return;
    checkSongDuplicate(); // unabhaengig davon, ob eine Track-ID ableitbar ist (Namens-Fallback)
    var id = parseTrackId(link);
    if (!id || id === lastLookupId) return;
    lastLookupId = id;
    var seq = ++lookupSeq;

    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;

    fetch('https://itunes.apple.com/lookup?id=' + encodeURIComponent(id) + '&country=de', ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || seq !== lookupSeq || !data.results || !data.results.length) return;
        var r = data.results[0];
        var year = r.releaseDate ? new Date(r.releaseDate).getFullYear() : null;
        var changed = false;
        changed = setAuto('artistName', r.artistName) || changed;
        changed = setAuto('songTitle', r.trackName) || changed;
        changed = setAuto('releaseYear', year && year >= 1900 && year <= MAX_YEAR ? year : null) || changed;
        changed = setAuto('genre', r.primaryGenreName) || changed;
        if (changed) {
          lookupHint.dataset.i18nKey = 'lookupOk';
          lookupHint.textContent = t('lookupOk');
          scheduleDraftSave();
        }
      })
      .catch(function () { /* Fehler still ignorieren */ })
      .then(function () { if (timer) clearTimeout(timer); });
  }

  var lookupDebounce = null;
  $('streamingLink').addEventListener('input', function () {
    clearTimeout(lookupDebounce);
    lookupDebounce = setTimeout(lookupTrack, 600);
  });
  $('streamingLink').addEventListener('change', lookupTrack);
  $('streamingLink').addEventListener('paste', function () { setTimeout(lookupTrack, 50); });

  // ---------------------------------------------------------------- Doppel-Song-Check (RPC)
  // public.indie_song_check liefert nur 'free' | 'pending' | 'approved'.
  // - Ergebnis steht in #lookupHint (aria-live) und blockiert das Absenden.
  // - RPC-Fehler werden still ignoriert (nicht blockieren).
  var dupCheck = { key: null, state: null, seq: 0 };
  var dupDebounce = null;

  function dupKey() {
    return getVal('streamingLink') + '\n' +
      IndieCore.normalizeName(getVal('artistName')) + '\n' +
      IndieCore.normalizeName(getVal('songTitle'));
  }

  function showDupHint(state) {
    if (state === 'pending' || state === 'approved') {
      var key = state === 'approved' ? 'dupApproved' : 'dupPending';
      lookupHint.dataset.i18nKey = key;
      lookupHint.textContent = t(key);
    } else if (lookupHint.dataset.i18nKey === 'dupPending' || lookupHint.dataset.i18nKey === 'dupApproved') {
      lookupHint.textContent = '';
      delete lookupHint.dataset.i18nKey;
    }
  }

  function setDupState(state) {
    dupCheck.state = state;
    showDupHint(state);
  }

  // Rueckgabe (Promise): 'pending' | 'approved' | null (frei/unbekannt/Fehler)
  function checkSongDuplicate() {
    var link = getVal('streamingLink');
    var artist = getVal('artistName');
    var title = getVal('songTitle');
    if (!link || !isAppleMusicLink(link)) {
      dupCheck.seq++;
      dupCheck.key = null;
      setDupState(null);
      return Promise.resolve(null);
    }
    var key = dupKey();
    if (dupCheck.key === key && dupCheck.state !== undefined) return Promise.resolve(dupCheck.state);
    var seq = ++dupCheck.seq;
    dupCheck.key = key;
    dupCheck.state = undefined;
    var client = getClient();
    if (!client || typeof client.rpc !== 'function') {
      dupCheck.key = null;
      setDupState(null);
      return Promise.resolve(null);
    }
    return client.rpc('indie_song_check', { p_link: link, p_artist: artist, p_title: title })
      .then(function (res) {
        if (seq !== dupCheck.seq) return null;
        if (!res || res.error) throw (res && res.error) || new Error('indie_song_check failed');
        var state = res.data === 'approved' ? 'approved' : (res.data === 'pending' ? 'pending' : null);
        setDupState(state);
        return state;
      })
      .catch(function () {
        // RPC-Fehler still ignorieren: nicht blockieren, naechster Versuch prueft neu
        if (seq === dupCheck.seq) {
          dupCheck.key = null;
          showDupHint(null);
        }
        return null;
      });
  }

  function scheduleDupCheck() {
    clearTimeout(dupDebounce);
    dupDebounce = setTimeout(checkSongDuplicate, 500);
  }

  ['streamingLink', 'artistName', 'songTitle'].forEach(function (id) {
    $(id).addEventListener('input', scheduleDupCheck);
    $(id).addEventListener('change', scheduleDupCheck);
  });

  // ---------------------------------------------------------------- Entwurf (localStorage, ohne E-Mail)
  var DRAFT_IDS = ['streamingLink', 'artistName', 'songTitle', 'releaseYear', 'genre'];
  [1, 2, 3, 4].forEach(function (c) {
    DRAFT_IDS.push('q' + c + 'Correct', 'q' + c + 'Wrong1', 'q' + c + 'Wrong2', 'q' + c + 'Wrong3');
  });

  var saveTimer = null;

  function collectDraft() {
    var fields = {};
    var any = false;
    DRAFT_IDS.forEach(function (id) {
      var v = $(id).value;
      if (v.trim() !== '') { fields[id] = v; any = true; }
    });
    return any ? { v: 1, ts: Date.now(), step: currentStep, fields: fields } : null;
  }

  function saveDraftNow() {
    clearTimeout(saveTimer);
    try {
      var d = collectDraft();
      if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      else localStorage.removeItem(DRAFT_KEY);
    } catch (e) { /* Private Mode o.ä. */ }
  }

  function scheduleDraftSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraftNow, 600);
  }

  function clearDraft() {
    clearTimeout(saveTimer);
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignorieren */ }
  }

  function restoreDraft() {
    var raw;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) { return; }
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      if (!d || d.v !== 1 || !d.fields || (Date.now() - d.ts) > DRAFT_MAX_AGE) { clearDraft(); return; }
      var restored = 0;
      Object.keys(d.fields).forEach(function (id) {
        if (DRAFT_IDS.indexOf(id) !== -1 && typeof d.fields[id] === 'string') {
          $(id).value = d.fields[id];
          restored++;
        }
      });
      if (!restored) { clearDraft(); return; }
      // Optionale Antworten aufklappen, wenn dort etwas steht
      form.querySelectorAll('.optional-answers').forEach(function (det) {
        if (Array.prototype.some.call(det.querySelectorAll('input'), function (i) { return i.value.trim(); })) det.open = true;
      });
      // Bereits vorhandenes Prefill soll nicht erneut überschrieben werden
      lastLookupId = parseTrackId(getVal('streamingLink'));
      draftNotice.hidden = false;
      showStep(Math.min(Math.max(parseInt(d.step, 10) || 1, 1), TOTAL_STEPS), { focus: false });
    } catch (e) {
      clearDraft();
    }
  }

  $('draftDiscard').addEventListener('click', function () {
    clearDraft();
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { setFieldError(el.id, null); });
    form.querySelectorAll('.optional-answers').forEach(function (det) { det.open = false; });
    autoFields.forEach(function (id) { delete $(id).dataset.auto; });
    lastLookupId = null;
    dupCheck.seq++;
    dupCheck.key = null;
    dupCheck.state = null;
    lookupHint.textContent = '';
    delete lookupHint.dataset.i18nKey;
    draftNotice.hidden = true;
    showStep(1);
    $('streamingLink').focus({ preventScroll: true });
  });

  form.addEventListener('input', scheduleDraftSave);

  // ---------------------------------------------------------------- Absenden
  var sbClient = null;
  function getClient() {
    if (sbClient) return sbClient;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    sbClient = window.supabase.createClient(SB_URL, SB_ANON);
    return sbClient;
  }

  function buildQuiz() {
    function cat(n) {
      return {
        correct: getVal('q' + n + 'Correct'),
        // Falschantworten: nur leere Strings filtern, sonst unveraendert (kein trim)
        // -> die Kuenstler-Antworten kommen byte-identisch in der DB an.
        wrong: ['q' + n + 'Wrong1', 'q' + n + 'Wrong2', 'q' + n + 'Wrong3']
          .map(function (id) { return $(id).value; })
          .filter(function (v) { return v !== ''; })
      };
    }
    return { heimat: cat(1), vibe: cat(2), funfact: cat(3), message: cat(4) };
  }

  function classifyError(err) {
    // 23505: neuer Unique-Index auf apple_track_id -> Duplikat-Info, sonst generisch
    return IndieCore.classifyError(err, navigator.onLine !== false);
  }

  function setBusy(on) {
    busy = on;
    btnSubmit.disabled = on;
    btnBack.disabled = on;
    btnSubmit.textContent = on ? t('submitting') : t('submitBtn');
  }

  function showThanks() {
    clearDraft();
    wizardBody.hidden = true;
    if (introBlock) introBlock.hidden = true;
    danke.hidden = false;
    try { history.replaceState(null, '', '#danke'); } catch (e) { /* ignorieren */ }
    danke.focus({ preventScroll: true });
    wizard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  async function submitForm() {
    // Alle Schritte prüfen; beim ersten ungültigen Schritt dorthin springen
    for (var n = 1; n <= TOTAL_STEPS; n++) {
      if (!checkStep(n, false)) {
        showStep(n);
        checkStep(n, true);
        return;
      }
    }

    // Spam: Honeypot gefüllt oder zu schnell -> Fake-Erfolg ohne Insert
    if ($('hpWebsite').value !== '' || (Date.now() - pageLoadedAt) < MIN_FILL_MS) {
      showThanks();
      return;
    }

    if (navigator.onLine === false) {
      setStatus('errorOffline');
      return;
    }

    // Doppel-Song-Check: bei 'pending'/'approved' Absenden blockieren (mit Erklaerung)
    var dupState = await checkSongDuplicate();
    if (dupState === 'pending' || dupState === 'approved') {
      var dupKeyName = dupState === 'approved' ? 'dupApproved' : 'dupPending';
      showDupHint(dupState);
      setStatus(dupKeyName);
      return;
    }

    setStatus(null);
    setBusy(true);
    try {
      var client = getClient();
      if (!client) throw new Error('Failed to fetch (supabase client unavailable)');

      var legalChecked = $('legalCheckbox').checked;
      var { error } = await client.from('indie_submissions').insert({
        artist: getVal('artistName'),
        title: getVal('songTitle'),
        year: parseInt(getVal('releaseYear'), 10),
        genre: getVal('genre'),
        link: getVal('streamingLink'),
        email: getVal('contactEmail'),
        legal_accepted: legalChecked,
        quiz: buildQuiz()
      });
      if (error) throw error;

      showThanks();
    } catch (err) {
      console.error('Error adding document: ', err);
      setStatus(classifyError(err));
    } finally {
      setBusy(false);
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    // Enter in einem Feld: in Schritt 1-3 wie "Weiter" behandeln
    if (currentStep < TOTAL_STEPS) { goNext(); return; }
    submitForm();
  });

  // ---------------------------------------------------------------- Teilen
  var shareNote = $('shareNote');
  $('shareBtn').addEventListener('click', async function () {
    var url = new URL('indie.html', window.location.href).href;
    var data = { title: 'Beatmaster Indie Spotlight', text: t('shareText'), url: url };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    var ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch (e) {
      try {
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.className = 'hp-field';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e2) { ok = false; }
    }
    shareNote.textContent = t(ok ? 'shareCopied' : 'shareFailed');
  });

  // ---------------------------------------------------------------- Sprache
  function setLanguage(lang) {
    currentLang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (translations[lang][key]) el.textContent = translations[lang][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (translations[lang][key]) el.setAttribute('placeholder', translations[lang][key]);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria-label');
      if (translations[lang][key]) el.setAttribute('aria-label', translations[lang][key]);
    });
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (lookupHint.dataset.i18nKey) lookupHint.textContent = t(lookupHint.dataset.i18nKey);
    if (shareNote.textContent) shareNote.textContent = '';
    rerenderMessages();
    // Dynamische Texte des Submit-Buttons
    if (!busy) btnSubmit.textContent = t('submitBtn');
  }

  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { setLanguage(btn.getAttribute('data-lang')); });
  });

  // ---------------------------------------------------------------- Init
  setLanguage(currentLang);
  showStep(1, { focus: false });
  restoreDraft();
  // Beim Laden (z. B. wiederhergestellter Entwurf) direkt pruefen, falls schon ein Link da ist
  if (getVal('streamingLink')) checkSongDuplicate();
})();
