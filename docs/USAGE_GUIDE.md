# swisseph-wasm Usage Guide

> [Docs index](README.md) · [API reference](DOCUMENTATION.md) · [Quick Reference](QUICK_REFERENCE.md) · [▶ Live Playground](https://prolaxu.github.io/swisseph-wasm/examples/playground.html) · [Install & overview](../README.md)

How to use swisseph-wasm in each environment and framework, plus best
practices and troubleshooting. For installation and a first example, see the
[README](../README.md#-installation).

## Contents

- [Node.js](#nodejs)
- [Vite](#vite)
- [Webpack](#webpack)
- [Next.js and other SSR frameworks](#nextjs-and-other-ssr-frameworks)
- [Vue](#vue)
- [React](#react)
- [Plain HTML (CDN)](#plain-html-cdn)
- [Best practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Node.js

Node 18 or newer. The package is an ES module, so use `import` (in a
`"type": "module"` project or an `.mjs` file):

```javascript
import SwissEph from 'swisseph-wasm';

const swe = new SwissEph();
await swe.initSwissEph();
try {
  const jd = swe.julday(2023, 6, 15, 12.0);
  const [sunLongitude] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
  console.log(`Sun longitude: ${sunLongitude.toFixed(2)}°`);
} finally {
  swe.close();
}
```

Complete example: [`examples/node-app`](../examples/node-app/).

## Vite

**No configuration needed** since 1.0.0 (tested with Vite 8, `vite dev` and
`vite build`). Vite finds `swisseph.wasm` and `swisseph.data` and copies them
into your build. Complete example: [`examples/vite-app`](../examples/vite-app/).

<details>
<summary>On swisseph-wasm 0.x or an older Vite? Use this config.</summary>

```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  server: { fs: { allow: ['..'] } },
  assetsInclude: ['**/*.wasm'],
  optimizeDeps: { exclude: ['swisseph-wasm'] },
});
```
</details>

## Webpack

**No configuration needed** since 1.0.0 (tested with Webpack 5.113, dev server
and production build). Webpack emits `swisseph.wasm` and `swisseph.data` as
assets automatically. Complete example:
[`examples/webpack-app`](../examples/webpack-app/).

Don't add `experiments.asyncWebAssembly` or a `webassembly/async` rule for
`.wasm` files. swisseph-wasm loads its `.wasm` by URL, and that rule makes the
build fail.

## Next.js and other SSR frameworks

swisseph-wasm runs in the browser and in Node, but it downloads about 2 MB of
data when it initializes, so only create it where it's needed:

- **In the browser:** create and initialize it in a client component (`'use client'`)
  inside `useEffect`, as in the [React](#react) example.
- **On the server** (route handlers, server components): initialize it once per
  server process and reuse the instance, rather than once per request.

Next.js uses Webpack or Turbopack, so no swisseph-specific config should be
needed. This isn't covered by CI yet; if you hit a problem, please
[open an issue](https://github.com/prolaxu/swisseph-wasm/issues). Don't add the
`asyncWebAssembly` setting that older guides suggested (see [Webpack](#webpack)).

## Vue

```vue
<script setup>
import SwissEph from 'swisseph-wasm';
import { onMounted, onUnmounted, ref } from 'vue';

const swe = new SwissEph();
let ready = null;
const isReady = ref(false);
const result = ref('');

onMounted(async () => {
  ready = swe.initSwissEph();
  try {
    await ready;
    isReady.value = true;
  } catch (error) {
    console.error('SwissEph initialization failed:', error);
  }
});

// close() only works after init has finished, so wait for it.
onUnmounted(() => ready?.then(() => swe.close(), () => {}));

function calculateSun() {
  const jd = swe.julday(2023, 6, 15, 12.0);
  const [longitude] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
  result.value = `Sun: ${longitude.toFixed(2)}°`;
}
</script>

<template>
  <button @click="calculateSun" :disabled="!isReady">Calculate Sun Position</button>
  <p v-if="result" v-text="result"></p>
</template>
```

Keep the instance in a plain variable, not a `ref`: Vue doesn't need to track
it, and wrapping it in a reactive proxy adds overhead to every call.

## React

A hook that initializes once and closes the instance on unmount:

```jsx
import { useEffect, useState } from 'react';
import SwissEph from 'swisseph-wasm';

export function useSwissEph() {
  const [swe, setSwe] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const instance = new SwissEph();
    const ready = instance.initSwissEph();
    let cancelled = false;

    ready.then(
      () => { if (!cancelled) setSwe(instance); },
      (err) => { if (!cancelled) setError(err); },
    );

    return () => {
      cancelled = true;
      // close() only works after init has finished, so wait for it. This also
      // covers React StrictMode, which unmounts right after the first mount.
      ready.then(() => instance.close(), () => {});
    };
  }, []);

  return { swe, error, isReady: swe !== null };
}

export function SunPosition() {
  const { swe, isReady, error } = useSwissEph();
  const [result, setResult] = useState('');

  if (error) return <p>Failed to load: {error.message}</p>;

  function handleCalculate() {
    const jd = swe.julday(2023, 6, 15, 12.0);
    const [longitude] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
    setResult(`Sun: ${longitude.toFixed(2)}°`);
  }

  return (
    <div>
      <button onClick={handleCalculate} disabled={!isReady}>Calculate Sun Position</button>
      {result && <p>{result}</p>}
    </div>
  );
}
```

The cleanup closes the instance the effect itself created, once its
initialization has finished. (Older versions of this example closed `swe` from
state, which is still `null` when the cleanup was captured, so the instance was
never closed.)

## Plain HTML (CDN)

No build step: import the library from jsDelivr, **pinned to a version tag**.
Don't use `@main`: jsDelivr caches branch refs for hours and can serve stale code.

```html
<!DOCTYPE html>
<html>
<head><title>swisseph-wasm example</title></head>
<body>
  <button id="calc" disabled>Loading…</button>
  <div id="result"></div>

  <script type="module">
    import SwissEph from 'https://cdn.jsdelivr.net/gh/prolaxu/swisseph-wasm@v1.0.0/src/swisseph.js';

    const btn = document.getElementById('calc');
    const result = document.getElementById('result');
    const swe = new SwissEph();

    try {
      await swe.initSwissEph();          // downloads ~2.1 MB of ephemeris data
      btn.disabled = false;
      btn.textContent = 'Calculate Sun Position';
    } catch (err) {
      result.textContent = 'Failed to load: ' + err.message;
    }

    btn.addEventListener('click', () => {
      const jd = swe.julday(2023, 6, 15, 12.0);
      const [longitude] = swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
      result.textContent = `Sun: ${longitude.toFixed(2)}°`;
    });
  </script>
</body>
</html>
```

Import `src/swisseph.js` by its full path as above. The bare package URL
(`https://cdn.jsdelivr.net/npm/swisseph-wasm`) doesn't keep the relative
`../wasm/` paths the library uses to find its files.

For production, prefer `npm install swisseph-wasm` with a bundler.

## Best practices

- **Initialize once, reuse the instance.** `initSwissEph()` loads ~2.1 MB of
  data; create one instance and use it for all calculations, rather than one
  per calculation.
- **Always `await initSwissEph()` before calling any method.** Methods called
  earlier throw `SwissEph not initialized. Call await initSwissEph() first.`
  In a UI, disable controls until it resolves.
- **Call `close()` when you're done** (in a `finally`, or on unmount) to free
  the WebAssembly resources. Call it only after `initSwissEph()` has resolved;
  before that it throws the "not initialized" error.
- **Use UT for `julday()` and `calc_ut()`.** Convert local times to UTC first,
  and remember months are 1–12.
- **Combine flags with `|`**, e.g. `swe.SEFLG_SWIEPH | swe.SEFLG_SPEED`.
- **Constants live on the instance** (`swe.SE_SUN`), so they exist after
  `new SwissEph()`; they don't need `initSwissEph()`.
- **Heavy searches** (eclipses over many years, heliacal events) can take a
  while. In a browser, run them in a Web Worker to keep the page responsive.

```javascript
async function calculate() {
  const swe = new SwissEph();
  await swe.initSwissEph(); // outside try: if init fails, there's nothing to close
  try {
    const jd = swe.julday(2023, 6, 15, 12.0);
    return swe.calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH);
  } finally {
    swe.close();
  }
}
```

## Troubleshooting

**`SwissEph: failed to load swisseph.wasm from <url> (HTTP 404)`** (or
`swisseph.data`)
The file isn't being served at that URL. With Vite or Webpack, make sure you
import `swisseph-wasm` normally and haven't added an old WASM config (see
[Vite](#vite), [Webpack](#webpack)). With a custom server, make sure the
package's `wasm/` folder is served next to `src/`.

**`WebAssembly.instantiate(): expected magic word 00 61 73 6d, found 3c 21 64 6f`**
On swisseph-wasm 0.x: the server returned an HTML page (usually a 404) instead
of `swisseph.wasm`. Upgrade to 1.0.0, which needs no bundler config and names
the URL that failed.

**`SwissEph not initialized. Call await initSwissEph() first.`**
A method was called before `initSwissEph()` finished. `await` it first.

**Webpack: `UnhandledSchemeError: Reading from "node:module"`**
Fixed in 1.0.0; upgrade. Also remove any `asyncWebAssembly` / `webassembly/async`
settings.

**`set_ephe_path('/some/host/path')` finds no files**
The library runs in a WebAssembly sandbox and can't read host paths. The
bundled files are already used by default; see
[Ephemeris files](../README.md#-ephemeris-files--paths).

**Results differ slightly from another program**
Check that both use the same time scale (UT vs ET/TT), flags (e.g.
`SEFLG_SPEED`, topocentric, sidereal mode) and ayanamsa.
