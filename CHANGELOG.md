# Changelog

All notable changes to this project are documented here. This project adheres
to [Semantic Versioning](https://semver.org/). Since 1.0.0, breaking changes
only happen in a new major version (pre-1.0, they bumped the minor version).

## [Unreleased]

### Changed

- CI pins emsdk to 6.0.3 and fails if the committed `wasm/` files differ from
  a build of the vendored source (#9).

## [1.1.0] - 2026-12-18

### Added

- **`calc_ut_ex()` and `calc_ex()`** return `{ xx, retflag, warning }`, so you
  can tell when the C library fell back from the Swiss Ephemeris files to
  Moshier, for example for dates outside 1800–2399 (#9).
- Constants `SE_HELFLAG_VISLIM_SCOTOPIC`, `SE_HELFLAG_AV` and sidereal modes
  43–46 (`SE_SIDM_LAHIRI_1940`, `SE_SIDM_LAHIRI_VP285`,
  `SE_SIDM_KRISHNAMURTI_VP291`, `SE_SIDM_LAHIRI_ICRC`).

### Fixed

- **`utc_to_jd()` throws on an invalid date or time.** Before, it ignored the C
  error and returned the previous call's Julian Days or uninitialized memory.
  Results for valid input are unchanged (#9).
- **`lat_to_lmt()` and `lmt_to_lat()` throw when the C library fails.** Before,
  they returned the input unchanged (#9).
- **`getLastError()` after `calc()` / `calc_ut()`** now holds the C warning, if
  any, and is cleared by a clean call instead of keeping an older error (#9).
- **House system `'G'` (Gauquelin) no longer crashes** with
  `memory access out of bounds`. `cusps` now holds all 36 sectors (37 values).
- **Memory corruption:** `pheno()` / `pheno_ut()`, `get_astro_models()` and the
  rise/set, occultation and Gauquelin functions with a star name wrote past the
  end of their buffers.
- **Infinite loops:** the crossing, eclipse and occultation searches never
  returned for `NaN`, infinite or extremely large input, nor did `solcross*()`
  with `SEFLG_HELCTR`, `helio_cross*()` with a negative body, or occultations of
  the Moon or Earth. They now throw or return `null`.
- **`date_conversion()`** throws for dates that do not exist, as intended, and
  accepts `SE_GREG_CAL` / `SE_JUL_CAL` as documented (it crashed before).
  `'G'` now means Gregorian like `'g'`; it was silently treated as Julian.
- **`initSwissEph()`** rejects if `swisseph.data` has the wrong size, for example
  when a server answers with an HTML page. Before, every calculation failed.
- **`close()`** does nothing before `initSwissEph()`, so calling it in `finally`
  no longer hides the error of a failed init.
- **`solcross*()`, `mooncross*()` and `time_equ()`** throw on failure instead of
  returning the start date minus 1, or 0.
- **`houses_armc()` / `houses_armc_ex2()` with `'I'`** (Sunshine) used
  uninitialized memory. They now take the Sun's declination as an optional last
  argument and throw without it.
- **`getLastError()`** is set by every method that returns `null`, and when a
  house system is replaced by Porphyry near the poles.
- **`get_astro_models()`** returns the models in use and no longer resets them.
- Unused array elements are 0 instead of uninitialized memory;
  `azalt_rev().distance` is 1.
- **Constants corrected to the C header values:** `SE_HELFLAG_AVKIND*` (each was
  one bit too low) and `SE_NSIDM_PREDEF` (47).
- **Types** now cover every constant, accept typed arrays and a `null` star name,
  and describe `date_conversion`'s last parameter correctly.
- **Docs and examples:** wrong ARMC in the house position sample, speeds that
  were always 0, and Delta T printed in the wrong unit.

## [1.0.0] - 2026-12-08

First stable release. **No breaking changes from 0.1.0**: every method,
constant and return shape is unchanged. A new compatibility test in CI
(`tests/api-compat.test.js`) checks this against the 0.1.0 API on every change,
and from now on 1.x releases only add features and fix bugs.

### Fixed

- **`initSwissEph()` no longer hangs when a file fails to load.** If
  `swisseph.wasm` or `swisseph.data` is missing, unreachable or invalid, the
  promise now rejects with a clear error naming the file and URL (for example
  `SwissEph: failed to load swisseph.data from https://… (HTTP 404)`). Before,
  a missing data file left the promise pending forever in browsers and crashed
  Node with an unhandled rejection.
- **Bundlers find the files automatically.** The `.wasm` and `.data` URLs are
  now written as `new URL('…', import.meta.url)` literals, so Vite, Webpack 5
  and Parcel detect and copy both files. Vite needs no configuration (tested
  with Vite 8 in dev and production builds); the old config still works.
- **Webpack 5 works with no configuration.** Before, Webpack browser builds
  failed with `UnhandledSchemeError` on the loader's Node-only
  `import("node:module")`; that import is now marked `webpackIgnore`
  (also applied in `tools/compile.sh`). The README's old Webpack config
  (`asyncWebAssembly` + a `webassembly/async` rule) broke the build and has
  been removed from the docs.
- **`examples/birth-chart.js`** crashed in `calculateHouses()`; fixed.
- **Electron renderers** are detected the same way as the Emscripten loader
  does, so the files are fetched correctly there.

### Changed

- **License metadata corrected to `AGPL-3.0-or-later`.** The bundled Swiss
  Ephemeris (v2.10.03) is licensed under the AGPL or the Swiss Ephemeris
  Professional License, so the package could never actually be used under
  plain GPL terms. This corrects the label; the terms that applied were
  already the AGPL's. Closed-source use still needs a license from
  Astrodienst AG. See the README license section.
- `engines.node` is now `>=18`, matching what CI tests. (0.1.0 already
  required a modern Node; nothing changed in practice.)
- `.wasm` and `.data` are now loaded by the wrapper in parallel and handed to
  the Emscripten module, instead of being fetched by it. Same files, same
  results.

### Added

- `package.json`: top-level `types` field (npm now shows the TypeScript badge),
  `types` listed first in `exports`, a `default` condition, and a
  `./wasm/*` export so the asset files can be imported directly
  (e.g. `swisseph-wasm/wasm/swisseph.wasm?url`).
- Starter apps: [`examples/vite-app`](examples/vite-app/),
  [`examples/webpack-app`](examples/webpack-app/) and
  [`examples/node-app`](examples/node-app/), built and run in CI.
- `tests/api-compat.test.js`, part of `npm test`.
- `llms.txt`: summary, setups and tested recipes for AI coding assistants.
  It replaces `llm.txt`, renamed to the standard name
  ([llmstxt.org](https://llmstxt.org/)) that AI tools look for.

## [0.1.0] - 2026-07-21

Correctness release. Every wrapped method is now verified against the genuine
Swiss Ephemeris C library (v2.10.03), in both Node and the browser.

### Breaking changes

Several wrappers had incorrect argument marshaling and returned garbage or
corrupted memory; fixing them changed their signatures and/or return shapes:

- **`refrac(inalt, atpress, attemp, calcFlag)`** — now matches the C signature
  and returns the converted altitude (a number). Previously took 6 args and
  read an unwritten buffer.
- **`refrac_extended(inalt, geoalt, atpress, attemp, lapseRate, calcFlag)`** —
  returns `{ converted, trueAltitude, apparentAltitude, refraction, dip }`.
- **`nod_aps` / `nod_aps_ut`** — return
  `{ ascending, descending, perihelion, aphelion, asc_node, desc_node,
  peri_lon, aphe_lon }`. Previously allocated too-small buffers (heap overflow)
  and mislabeled the descending node as "apsides".
- **`rise_trans` / `rise_trans_true_hor`** — signature is now
  `(jd, planet, starname, epheFlag, rsmi, geopos, atpress, attemp[, horhgt])`
  and returns `tret` (event time in `tret[0]`).
- **All `sol_eclipse_*`, `lun_eclipse_*`, `lun_occult_*`** — take a `geopos`
  array `[lon, lat, alt]` (not separate scalars) and return structured objects:
  `where` → `{ retFlag, geopos, attr }`, `how` → `{ retFlag, attr }`,
  `when`/`when_glob` → `{ retFlag, tret }`, `when_loc` → `{ retFlag, tret, attr }`.

### Fixed

- **Use-after-free** in ~20 methods that returned a live `Float64Array` view
  into just-freed WASM heap; all now copy out with `.slice()` before freeing.
- **`get_orbital_elements`, `orbit_max_min_true_distance`, `heliacal_ut`,
  `heliacal_pheno_ut`, `vis_limit_mag`** were stubs returning the raw int
  status; they now allocate proper I/O buffers and return real data.
- Removed a duplicate `houses()` definition that passed the house system as a
  string instead of a char code.
- Methods called before `initSwissEph()` now throw a clear error instead of a
  cryptic "Cannot read properties of undefined".
- `fixstar*` now use a full-size (256-byte) star buffer — the C library writes
  the resolved catalog name back into it, which could overflow the previous
  `name.length + 1` allocation.

### Added

- 20 previously-unwrapped public functions: the crossing family
  (`solcross`, `mooncross`, `mooncross_node`, `helio_cross` and `_ut`
  variants), `deltat_ex`, `house_name`, `gauquelin_sector`, `calc_pctr`,
  `lat_to_lmt`, `lmt_to_lat`, `get_library_path`, `get_current_file_data`,
  `set_delta_t_userdef`, `set_interpolate_nut`, `get_astro_models`,
  `set_astro_models`.
- Complete TypeScript definitions: all 104 wrapped methods are typed
  (`tsc --strict` clean).
- **`getLastError()`** — returns the C library's error message after a call
  that returned `null` / `{ error }` (wired into `calc*`, `fixstar*`,
  `nod_aps*`, `helio_cross*`).
- JS-vs-C verification harness (`npm run verify`), an in-browser harness
  (`verification/browser_test.html`), and a GitHub Actions CI workflow that
  runs the tests, type-check, verification, and a from-source WASM rebuild.
- Interactive **playground** (`examples/playground.html`) with a Monaco code
  editor and autocomplete driven by the package's own type definitions.
- `llms.txt` — a concise, LLM-oriented API reference.

### Changed

- Swiss Ephemeris C source is now **vendored** (no git submodule); builds are
  offline and deterministic. `init-dependency.sh` verifies the toolchain;
  `update-swisseph.sh` bumps the vendored version.
- Data bundle trimmed from ~12 MB to ~2.1 MB by no longer preloading the unused
  `seasnam.txt` asteroid-name file.
