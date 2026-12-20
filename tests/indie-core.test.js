'use strict';

/**
 * Unit-Tests fuer assets/js/indie-core.js (Doppel-Song-Check des Web-Formulars).
 * Lauf: npm test  (node --test tests/*.test.js)
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    DUPLICATE_TRACK_CONSTRAINT,
    parseTrackId,
    normalizeName,
    isDuplicateTrackError,
    classifyError,
} = require('../assets/js/indie-core.js');

test('parseTrackId: Song-URL /song/slug/id', () => {
    assert.equal(parseTrackId('https://music.apple.com/de/song/electric-nights/1234567890'), '1234567890');
    assert.equal(parseTrackId('https://music.apple.com/song/foo/987654321?l=en'), '987654321');
    assert.equal(parseTrackId('https://music.apple.com/us/song/slug/555555555#reviews'), '555555555');
    assert.equal(parseTrackId('https://music.apple.com/de/song/123456789'), '123456789');
});

test('parseTrackId: Album-URL mit ?i= Track-Parameter hat Vorrang', () => {
    assert.equal(parseTrackId('https://music.apple.com/de/album/some-album/111111111?i=222222222'), '222222222');
    assert.equal(parseTrackId('https://music.apple.com/de/album/x/111?foo=1&i=333333333&bar=2'), '333333333');
});

test('parseTrackId: Album-ID wird NIE als Track-ID verwendet', () => {
    assert.equal(parseTrackId('https://music.apple.com/de/album/foo/111111111'), null);
    assert.equal(parseTrackId('https://music.apple.com/de/album/foo/111111111?l=en'), null);
    assert.equal(parseTrackId('https://music.apple.com/de/playlist/foo/pl.1234'), null);
    assert.equal(parseTrackId('nicht mal eine url'), null);
    assert.equal(parseTrackId(''), null);
    assert.equal(parseTrackId(null), null);
    assert.equal(parseTrackId(42), null);
});

test('normalizeName: Diakritika, ESZETT, Satzzeichen, Whitespace, Case', () => {
    assert.equal(normalizeName('  Mila   NOVA '), 'mila nova');
    assert.equal(normalizeName('Straße'), 'strasse');
    assert.equal(normalizeName('STRASSE'), 'strasse');
    assert.equal(normalizeName('Café Olé!'), 'cafe ole');
    assert.equal(normalizeName('AC/DC'), 'acdc');
    assert.equal(normalizeName("Rock 'n' Roll"), 'rock n roll');
    assert.equal(normalizeName('Łódź'), 'łodz');
    assert.equal(normalizeName('Berlin\t-\n2024'), 'berlin 2024');
    assert.equal(normalizeName(null), '');
    assert.equal(normalizeName(undefined), '');
});

test('normalizeName: gleicher Song in verschiedener Schreibweise ist gleich', () => {
    assert.equal(normalizeName('Électric Nights'), normalizeName('electric nights'));
    assert.equal(normalizeName('Die Ärzte'), normalizeName('die arzte'));
    assert.equal(normalizeName('Großstadt'), normalizeName('grossstadt'));
    assert.notEqual(normalizeName('Mila Nova'), normalizeName('Mila Nowa'));
});

test('23505-Mapping: Constraint-Name unterscheidet Duplikat von generisch', () => {
    assert.equal(DUPLICATE_TRACK_CONSTRAINT, 'indie_submissions_apple_track_id_key');

    const dupErr = {
        code: '23505',
        message: `duplicate key value violates unique constraint "${DUPLICATE_TRACK_CONSTRAINT}"`,
        details: 'Key (apple_track_id)=(1234567890) already exists.',
    };
    assert.equal(isDuplicateTrackError(dupErr), true);
    assert.equal(classifyError(dupErr, true), 'errorDuplicate');

    // Anderer 23505 (z. B. kuenftiger Index) -> generisch
    const otherDup = { code: '23505', message: 'duplicate key value violates unique constraint "some_other_key"' };
    assert.equal(isDuplicateTrackError(otherDup), false);
    assert.equal(classifyError(otherDup, true), 'errorMsg');

    // Ohne code kein Duplikat
    assert.equal(isDuplicateTrackError({ message: DUPLICATE_TRACK_CONSTRAINT }), false);
    assert.equal(classifyError(null, true), 'errorMsg');
});

test('classifyError: offline / Netzwerkfehler -> errorOffline', () => {
    assert.equal(classifyError(new Error('TypeError: Failed to fetch'), true), 'errorOffline');
    assert.equal(classifyError(new Error('NetworkError when attempting to fetch resource.'), true), 'errorOffline');
    assert.equal(classifyError(new Error('irgendwas'), false), 'errorOffline');
    assert.equal(classifyError(new Error('irgendwas'), true), 'errorMsg');
});
