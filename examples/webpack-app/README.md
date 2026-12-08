# swisseph-wasm — Webpack example

The same small chart app as the [Vite example](../vite-app/), built with
Webpack 5.

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # production build in dist/
```

**No swisseph-specific Webpack configuration is needed.** Webpack 5 finds
`swisseph.wasm` and `swisseph.data` and emits them as assets. Everything in
[`webpack.config.js`](webpack.config.js) is ordinary app setup (HTML template,
CSS, dev server port).

Don't add `asyncWebAssembly` or a `webassembly/async` rule for `.wasm` files:
swisseph-wasm loads its `.wasm` by URL, and that rule breaks the build.

**Copying this example?** In `package.json`, replace
`"swisseph-wasm": "file:../.."` with `"swisseph-wasm": "^1.0.0"`.
