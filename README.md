# swisseph-wasm: Swiss Ephemeris for JavaScript & TypeScript

[![npm version](https://img.shields.io/npm/v/swisseph-wasm.svg)](https://www.npmjs.com/package/swisseph-wasm)
[![npm downloads](https://img.shields.io/npm/dm/swisseph-wasm.svg)](https://www.npmjs.com/package/swisseph-wasm)
[![CI](https://github.com/prolaxu/swisseph-wasm/actions/workflows/ci.yml/badge.svg)](https://github.com/prolaxu/swisseph-wasm/actions/workflows/ci.yml)
[![Verified against C](https://img.shields.io/badge/verified-vs%20Swiss%20Ephemeris%20C-brightgreen.svg)](verification/)
[![TypeScript](https://img.shields.io/badge/types-included-blue.svg)](types/index.d.ts)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)

The Swiss Ephemeris C library (v2.10.03) compiled to WebAssembly, with the full API (90+ functions) for browsers and Node.js: planet positions, houses, sidereal/Vedic ayanamsas, eclipses, rise/set, fixed stars and more. Every wrapped function is verified against the native C library.

```bash
npm install swisseph-wasm
```

```js
import SwissEph from 'swisseph-wasm';

const swe = new SwissEph();
await swe.initSwissEph();
const jd = swe.julday(2000, 1, 1, 12);
const [sunLongitude] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
```

**Stable since 1.0.0.** The API follows [semantic versioning](https://semver.org/): 1.x releases only add features and fix bugs, and nothing in the existing API is removed or changed before 2.0. A compatibility test in CI checks every method, constant and return shape against the 1.0 API.

## 🌟 Features

- **Complete API**: 90+ Swiss Ephemeris functions: planets, asteroids, houses (all systems), sidereal/Vedic ayanamsas, eclipses, occultations, rise/set/transit, heliacal events, fixed stars, crossings, coordinate and time conversions
- **Verified against C**: every wrapped function is checked against the native Swiss Ephemeris C library, in Node and in a real browser
- **Runs everywhere**: Node.js 18+ and all current browsers; Vite and Webpack 5 need no configuration
- **TypeScript**: complete type definitions included, no `@types` package needed
- **Offline**: ephemeris data for ~1800–2400 AD is bundled; no server or network calls
- **Zero dependencies**
- **Stable API**: semver, no breaking changes within 1.x

**☕ Enjoying this project?** [Support development on Ko-fi](https://ko-fi.com/prolaxu) to help keep it free and actively maintained!

## 🚀 Try it

- **[Playground](https://prolaxu.github.io/swisseph-wasm/examples/playground.html)**: live code editor with autocomplete on the full API, no install
- **[Interactive demo](https://prolaxu.github.io/swisseph-wasm/examples/demo.html)**: planetary positions, birth charts, houses, sidereal vs tropical, aspects
- **Starter apps** you can copy: [Vite](examples/vite-app/), [Webpack](examples/webpack-app/) and [Node](examples/node-app/)

## 📦 Installation

```bash
npm install swisseph-wasm      # or: yarn add swisseph-wasm / pnpm add swisseph-wasm
```

Without a build step, import it from a CDN, **pinned to a version tag** (jsDelivr caches `@main` for hours):

```html
<script type="module">
  import SwissEph from 'https://cdn.jsdelivr.net/gh/prolaxu/swisseph-wasm@v1.0.0/src/swisseph.js';
</script>
```

## ⚡ Quick start

```javascript
import SwissEph from 'swisseph-wasm';

const swe = new SwissEph();
await swe.initSwissEph();            // async: loads WebAssembly + ~2.1 MB ephemeris data

const jd = swe.julday(1990, 5, 15, 19.5);   // 15 May 1990, 19:30 UT

// Tropical Sun, with speed
const [sunLon, , , sunSpeed] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SPEED);

// Sidereal Moon (Lahiri ayanamsa)
swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
const [moonLon] = swe.calc_ut(jd, swe.SE_MOON, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);

// Placidus houses for New York: cusps[1..12], ascmc[0] = Ascendant, ascmc[1] = MC
const { cusps, ascmc } = swe.houses(jd, 40.7128, -74.0060, 'P');

console.log({ sunLon, sunSpeed, moonLon, ascendant: ascmc[0], mc: ascmc[1] });
swe.close();                          // free resources when done
```

Two rules that trip people up:

1. **`await swe.initSwissEph()` before calling any method.** Methods called earlier throw `SwissEph not initialized. Call await initSwissEph() first.`
2. **Constants live on the instance** (`swe.SE_SUN`, `swe.SEFLG_SWIEPH`).

For a full birth chart (planets, signs, houses, aspects), see [`examples/birth-chart.js`](examples/birth-chart.js) and the [Node app](examples/node-app/).

## 🌐 Frameworks and environments

| Environment | Setup |
|---|---|
| Node.js 18+ | `import SwissEph from 'swisseph-wasm'` ([example](examples/node-app/)) |
| Vite | No config needed ([example](examples/vite-app/)) |
| Webpack 5 | No config needed ([example](examples/webpack-app/)). Don't add `asyncWebAssembly` / a `webassembly/async` rule: it breaks the build |
| Next.js / SSR | Initialize in a client component or once per server process ([guide](docs/USAGE_GUIDE.md#nextjs-and-other-ssr-frameworks)) |
| Vue, React | Component and hook examples in the [Usage Guide](docs/USAGE_GUIDE.md#vue) |
| Plain HTML | CDN import above ([full example](docs/USAGE_GUIDE.md#plain-html-cdn)) |

Using swisseph-wasm 0.x with Vite? See the [legacy Vite config](docs/USAGE_GUIDE.md#vite).

## ⚖️ How it compares

There are several Swiss Ephemeris packages for JavaScript. They differ mainly
in where they run and how much of the C library they expose:

| Package | Runs in | How | Unpacked size | Notes |
|---|---|---|---|---|
| **swisseph-wasm** | Browser + Node | WebAssembly | 3.1 MB | Full C API (90+ functions), every function verified against the C library, ephemeris data for ~1800–2400 AD bundled, no bundler config |
| [`sweph`](https://www.npmjs.com/package/sweph) | Node | Native addon | 5.5 MB | Full API, the most widely used Node binding; no browser support |
| [`@swisseph/browser`](https://www.npmjs.com/package/@swisseph/browser) | Browser | WebAssembly | 0.7 MB | Friendly typed API covering a subset (~30 methods); Moshier built in, Swiss Ephemeris files loaded separately |
| [`@swisseph/node`](https://www.npmjs.com/package/@swisseph/node) | Node | Native addon | 6.6 MB | Same typed API as `@swisseph/browser`, for Node |
| [`swisseph`](https://www.npmjs.com/package/swisseph) | Node | Native addon (compiled on install) | 14 MB | Older binding; last release in 2022 |
| [`sweph-wasm`](https://www.npmjs.com/package/sweph-wasm) | Browser + Node | WebAssembly | 111 MB | Large package |

Sizes are from npm as of December 2026.

**Choose swisseph-wasm** when you need the same code in the browser and in
Node, the full Swiss Ephemeris API, or a library that works offline with no
native build step. For a Node-only server where you can use a native addon,
`sweph` is also a strong choice.

## 📚 Documentation

| Document | What's in it |
|---|---|
| [**Usage Guide**](docs/USAGE_GUIDE.md) | Node, Vite, Webpack, Next.js, Vue, React, CDN; best practices; **troubleshooting** |
| [**API reference**](docs/DOCUMENTATION.md) | Methods grouped by area, constants, examples |
| [**Quick Reference**](docs/QUICK_REFERENCE.md) | One-page cheatsheet |
| [**Examples**](examples/README.md) | Starter apps, interactive pages, Node scripts |
| [**CHANGELOG**](CHANGELOG.md) | Release notes |
| [`llm.txt`](llm.txt) | API summary for AI coding assistants |

## 📂 Ephemeris Files & Paths

This library runs the Swiss Ephemeris **inside WebAssembly**, so ephemeris files are handled differently than the native C library.

### Host OS paths do NOT work

Because everything runs in the Emscripten virtual filesystem, host operating-system paths are **not** valid arguments to `set_ephe_path()`. Passing something like `/home/user/ephe` or `C:\sweph` will not find any files — that directory does not exist inside the WASM sandbox.

### Bundled ephemeris files

The required ephemeris files are bundled into `wasm/swisseph.data` and mounted in the Emscripten virtual filesystem at `/sweph`. `initSwissEph()` already points the engine at this directory, so **no `set_ephe_path()` call is needed for normal use**.

The bundled files are:

| File | Contents |
| --- | --- |
| `sepl_18.se1` | Main planets |
| `semo_18.se1` | Moon |
| `seas_18.se1` | Main asteroids (Ceres, Pallas, Juno, Vesta, Chiron, Pholus) |
| `sefstars.txt` | Fixed star catalog |
| `seorbel.txt` | Orbital elements for fictitious bodies |
| `seleapsec.txt` | Leap-second table |

**Date coverage** of the bundled `.se1` files is approximately **1800–2400 AD**. That range covers the vast majority of astrological and astronomical use cases without any extra configuration.

> Note: `compile.sh` preloads each required data file explicitly (see the list above). The `seas_18.se1` asteroid-name file `seasnam.txt` (~9.5 MB) is intentionally **not** bundled, since no exported function reads it — this keeps `swisseph.data` small.

## 🛠️ Building from source

The prebuilt `wasm/` directory is committed, so **you do not need to build anything to use the library**. Rebuild only when you change the C sources, the bundled ephemeris data, or the exported function list.

### Prerequisites

- **Emscripten SDK (`emcc`)** — the C→WebAssembly compiler. Install and activate it once:

  ```bash
  git clone https://github.com/emscripten-core/emsdk.git
  cd emsdk
  ./emsdk install latest
  ./emsdk activate latest
  source ./emsdk_env.sh        # puts emcc on your PATH for this shell
  ```

  See <https://emscripten.org/docs/getting_started/downloads.html> for details. This build is known to work with Emscripten 3.x.

- **Node.js ≥ 18** — to run the test suite.

### Source layout

- `deps/swisseph/` — the **vendored** Swiss Ephemeris C source (currently v2.10.03). It is committed directly (no git submodule), so builds are offline and deterministic.
- `deps/sweph/` — the ephemeris data files preloaded into the virtual filesystem at `/sweph`.

### Build steps

```bash
./tools/init-dependency.sh    # preflight: verifies source, data and emcc are present
./tools/compile.sh            # compiles deps/swisseph -> wasm/swisseph.{js,wasm,data}
npm test                # runs the test suite against the freshly built wasm/
```

### Changing the vendored Swiss Ephemeris version

```bash
./tools/update-swisseph.sh              # pull latest upstream master
./tools/update-swisseph.sh v2.10.03     # or pin a specific tag/commit
git diff deps/swisseph            # review the change, then ./tools/compile.sh && npm test
```

`update-swisseph.sh` does a shallow, blobless, sparse fetch of the upstream `*.c`/`*.h` only — it never downloads the hundreds of MB of ephemeris data that upstream bundles alongside its source.

### Adding ephemeris files for other date ranges

To support dates outside ~1800–2400 AD (or to add more asteroids):

1. Download the `.se1` files you need from the official archive:
   <https://www.astro.com/ftp/swisseph/ephe/>
2. Place them in `deps/sweph/`.
3. Add a matching `--preload-file ./deps/sweph/<file>@/sweph/<file>` line to `compile.sh`, then run `./tools/compile.sh`. The files then appear under `/sweph` at runtime — exactly where the engine looks.

## 🧪 Testing

```bash
npm test          # test suite + public API compatibility check (Node)
npm run verify    # compile the vendored C library with gcc and diff every
                  # wrapped method against it (needs gcc + node)
```

- **Verified against C:** `npm run verify` compiles the vendored Swiss Ephemeris C source, generates reference values from it, and checks that the WebAssembly wrappers return the same numbers (tolerance 1e-6). The same checks run in a real browser at `verification/browser_test.html` (`npm run demo`, then open it).
- **No breaking changes:** `tests/api-compat.test.js` checks every public method, constant and return shape against the 1.0 API.
- **CI** runs all of this on Node 18, 20 and 22, rebuilds the WebAssembly from source, and builds the Vite, Webpack and Node example apps.

## 📁 Project structure

```
swisseph-wasm/
├── src/swisseph.js        # the library (JavaScript wrapper)
├── types/index.d.ts       # TypeScript definitions
├── wasm/                  # compiled Swiss Ephemeris: swisseph.js, .wasm, .data
├── deps/
│   ├── swisseph/          # vendored Swiss Ephemeris C source
│   └── sweph/             # ephemeris data files bundled into swisseph.data
├── examples/              # starter apps (vite-app, webpack-app, node-app), demo, playground
├── docs/                  # usage guide, API reference, quick reference
├── tests/                 # test suite, API compatibility test
├── verification/          # JS-vs-C verification (Node + browser)
└── tools/                 # build, verification and update scripts
```

## 🤝 Contributing

Contributions are welcome:

1. Fork the repository and create a branch
2. Make your change, with tests for new functionality
3. Run `npm test` and `npm run verify`
4. Update the docs if behaviour changes
5. Open a pull request

Report bugs and ask questions in [GitHub Issues](https://github.com/prolaxu/swisseph-wasm/issues).

## 📜 License & Important Legal Information

### **📋 Project License**
This project is licensed under **AGPL-3.0-or-later** - see the [LICENSE](LICENSE) file for details.

> Versions up to 0.1.0 were labelled GPL-3.0-or-later. The bundled Swiss Ephemeris (v2.10.03) is licensed under the AGPL (or a commercial license), so from 1.0.0 the package uses the license that actually applies. Nothing else changed.

### **⚖️ Swiss Ephemeris Licensing**

**IMPORTANT**: This library incorporates the Swiss Ephemeris, which uses a **dual licensing model**:

#### **🆓 Option A: GNU Affero General Public License (AGPL)**
- ✅ **Free to use**, including commercially
- ✅ Your whole project must be released under the AGPL (or a compatible license)
- ⚠️ The AGPL also covers network use: if users interact with your software over a network (e.g. a web app or API), you must offer them its source code

#### **💼 Option B: Swiss Ephemeris Professional License**
- Required for closed-source / proprietary software
- Purchased from Astrodienst AG; contact them for pricing and terms

### **📞 Commercial Licensing Contact**

For commercial use of Swiss Ephemeris:

**Astrodienst AG**
📧 Email: swisseph@astro.ch
🌐 Website: https://www.astro.com/swisseph/
📍 Address: Dammstrasse 23, CH-8702 Zollikon, Switzerland

### **🔍 License Compliance Guide**

| Use Case | License Required | Action Needed |
|----------|------------------|---------------|
| 🆓 **Open Source Project** | AGPL v3 | ✅ Use freely, release your project under the AGPL |
| 🌐 **Public web app / API (open source)** | AGPL v3 | ✅ Publish the source of your app to its users |
| 💼 **Closed-source Product** | Professional License | ⚠️ Contact Astrodienst AG |
| 🏢 **Closed-source Internal Tools** | Professional License | ⚠️ Contact Astrodienst AG |

### **📚 Additional Resources**

- 📖 [Swiss Ephemeris Official Documentation](https://www.astro.com/swisseph/)
- ⚖️ [AGPL v3 License Text](https://www.gnu.org/licenses/agpl-3.0.html)
- 🏢 [Commercial Licensing Information](https://www.astro.com/swisseph/swephinfo_e.htm#_Toc46391649)

### **⚠️ Disclaimer**

The author of `swisseph-wasm` is not affiliated with Astrodienst AG and cannot provide commercial licenses for Swiss Ephemeris. This WebAssembly wrapper is provided "as is" under the AGPL v3. Users are responsible for ensuring compliance with Swiss Ephemeris licensing terms for their specific use case. This is not legal advice.

## 🙏 Credits

The [Swiss Ephemeris](https://www.astro.com/swisseph/) is developed by Astrodienst AG. This package compiles it to WebAssembly and wraps it for JavaScript.
