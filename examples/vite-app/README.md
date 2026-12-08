# swisseph-wasm — Vite example

A small browser app: pick a date and place, get planet positions (tropical and
sidereal/Lahiri), Ascendant, MC and Placidus houses. Everything runs locally in
WebAssembly.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The app code is in [`src/main.js`](src/main.js).

**No Vite configuration is needed for swisseph-wasm.** Vite finds
`swisseph.wasm` and `swisseph.data` automatically and copies them into the
build. The `vite.config.js` here only exists because this example links to the
library in the parent repository.

**Copying this example?** Delete `vite.config.js` and, in `package.json`,
replace `"swisseph-wasm": "file:../.."` with `"swisseph-wasm": "^1.0.0"`.
