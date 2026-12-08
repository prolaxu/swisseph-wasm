import { defineConfig } from 'vite';

// swisseph-wasm needs no Vite config: `npm install swisseph-wasm` and import it.
//
// This file exists only because this example links to the library in the
// parent repo ("file:../.."), which lives outside the project folder. Vite's
// dev server refuses to serve files from there unless allowed. Delete this file
// if you copy the example and install swisseph-wasm from npm.
export default defineConfig({
  server: {
    fs: { allow: ['../..'] },
  },
});
