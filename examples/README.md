# Examples

Runnable examples for **swisseph-wasm**: three starter apps, two interactive
browser pages and two Node scripts.

## Starter apps

Complete, minimal projects you can copy as a starting point.

| App | What it is |
| --- | --- |
| [**vite-app/**](vite-app/) | Browser app built with Vite: date/place form, planets (tropical + sidereal), Ascendant, MC, houses. No Vite config needed. |
| [**webpack-app/**](webpack-app/) | The same browser app built with Webpack 5. No swisseph-specific Webpack config needed. |
| [**node-app/**](node-app/) | Node.js command-line app printing the same chart. |

```bash
cd examples/vite-app && npm install && npm run dev
cd examples/webpack-app && npm install && npm run dev
cd examples/node-app && npm install && npm start
```

## Interactive (browser)

Served on GitHub Pages, or run locally with `npm run demo` (serves this repo on
`http://localhost:8000`).

| Example | What it is |
| --- | --- |
| [**playground.html**](playground.html) — [live](https://prolaxu.github.io/swisseph-wasm/examples/playground.html) | Code editor with **autocomplete on the full API**. Write and run any method in the browser. Opens on a complete Vedic birth-chart example. |
| [**demo.html**](demo.html) — [live](https://prolaxu.github.io/swisseph-wasm/examples/demo.html) | Guided showcase: planetary positions, birth charts, houses, sidereal vs tropical, aspects. |

## Node scripts

Run from the repo root:

```bash
node examples/basic-usage.js     # planetary positions, time functions, common patterns
node examples/birth-chart.js     # BirthChartCalculator: full natal chart from date/time/place
```

| Script | What it shows |
| --- | --- |
| [`basic-usage.js`](basic-usage.js) | The essentials — init, `julday`, `calc_ut`, houses, ayanamsa, cleanup. |
| [`birth-chart.js`](birth-chart.js) | A reusable `BirthChartCalculator` producing planet positions, signs, and houses. |

## Every example follows the same shape

```js
import SwissEph from '../src/swisseph.js';   // or 'swisseph-wasm' when installed

const swe = new SwissEph();
await swe.initSwissEph();   // async — downloads ~2.1 MB of ephemeris data
// ... use swe.<method>() ...
swe.close();                // free WASM memory
```

## More

- [Documentation index](../docs/README.md) · [API reference](../docs/DOCUMENTATION.md) · [Quick reference](../docs/QUICK_REFERENCE.md)
- [Swiss Ephemeris programmer's manual](https://www.astro.com/swisseph/swephprg.htm)
