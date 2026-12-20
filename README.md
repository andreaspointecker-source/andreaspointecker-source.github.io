# Beatmaster - Official Website

This is the official landing page for **Beatmaster**, the ultimate music quiz app.

## Features
- Real-time multiplayer
- Thousands of songs
- Custom game modes
- Modern, sleek UI

## App-ads.txt
This repository hosts the `app-ads.txt` file for AdMob verification.

## Tests
`indie.html` nutzt `assets/js/indie-core.js` (Track-ID-Parsing, Namens-Normalisierung,
23505-Mapping, identisch zur App: `src/utils/indieDedupe.js`). Unit-Tests ohne Build:

```
npm test    # node --test tests/*.test.js
```
