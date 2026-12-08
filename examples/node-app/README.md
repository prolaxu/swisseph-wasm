# swisseph-wasm — Node.js example

A tiny command-line app that prints a birth chart: tropical and sidereal
(Lahiri) planet positions, retrograde flags, Ascendant, MC and Placidus houses.

```bash
npm install
npm start                                               # right now, Kathmandu
node index.js 1990-05-15T14:30:00Z 40.7128 -74.0060     # date (UTC), latitude, longitude
```

Requires Node 18+. All the code is in [`index.js`](index.js).

**Copying this example?** In `package.json`, replace `"swisseph-wasm": "file:../.."`
(which points at this repository) with `"swisseph-wasm": "^1.0.0"`.
