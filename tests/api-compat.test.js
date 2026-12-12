#!/usr/bin/env node
/**
 * Public API compatibility test.
 *
 * Guards the promise that 1.x never breaks existing users. It compares the
 * current build against tests/api-snapshot.json, which records:
 *   - every public method name on SwissEph
 *   - every constant (name and value)
 *   - the *shape* of every value returned while running the full
 *     verification suite (verification/checks.js calls every wrapped method):
 *     type, array/typed-array kind and length, object keys (recursively)
 *
 * Additions are allowed (new methods, constants, extra object keys).
 * Removals or changes fail the test.
 *
 *   node tests/api-compat.test.js            # check
 *   node tests/api-compat.test.js --update   # rewrite the snapshot (only for deliberate, additive changes)
 *
 * SWE_SRC=/path/to/swisseph.js overrides the module under test (used to take
 * the baseline from a released version).
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { runChecks } from '../verification/checks.js';

const root = new URL('..', import.meta.url);
const snapshotPath = fileURLToPath(new URL('tests/api-snapshot.json', root));
const srcUrl = process.env.SWE_SRC
  ? pathToFileURL(process.env.SWE_SRC).href
  : new URL('src/swisseph.js', root).href;
const { default: SwissEph } = await import(srcUrl);

// Describe the structure of a value, not its numbers.
function shape(v) {
  if (v === null) return 'null';
  if (ArrayBuffer.isView(v)) return `${v.constructor.name}(${v.length})`;
  if (Array.isArray(v)) {
    const items = v.map(shape);
    return items.every((s) => s === items[0]) ? `Array(${v.length})<${items[0] ?? ''}>` : items;
  }
  if (typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]));
  }
  return typeof v;
}

// Public methods, from the class prototype (private #methods are invisible here).
const methods = Object.getOwnPropertyNames(SwissEph.prototype)
  .filter((n) => n !== 'constructor' && typeof Object.getOwnPropertyDescriptor(SwissEph.prototype, n).value === 'function')
  .sort();

const swe = new SwissEph();
await swe.initSwissEph();

const constants = Object.fromEntries(
  Object.keys(swe).filter((k) => /^SE|^SEFLG|^SE_/.test(k) || /^[A-Z][A-Z0-9_]+$/.test(k)).sort().map((k) => [k, swe[k]]),
);

// Record the return shape of every call made by the verification suite.
const shapes = {};
const recorder = new Proxy(swe, {
  get(target, prop) {
    const v = target[prop];
    if (typeof v !== 'function') return v;
    return (...args) => {
      const r = v.apply(target, args);
      const s = JSON.stringify(shape(r));
      (shapes[prop] ??= new Set()).add(s);
      return r;
    };
  },
});
const reference = JSON.parse(readFileSync(new URL('verification/reference.json', root), 'utf8'));
let runError = null;
try {
  runChecks(recorder, reference);
} catch (e) {
  runError = e; // e.g. a renamed/removed method; reported below
}
swe.close();
if (runError && process.argv.includes('--update')) throw runError;

const current = {
  methods,
  constants,
  shapes: Object.fromEntries(Object.keys(shapes).sort().map((k) => [k, [...shapes[k]].sort()])),
};

if (process.argv.includes('--update')) {
  writeFileSync(snapshotPath, JSON.stringify(current, null, 2) + '\n');
  console.log(`Wrote ${snapshotPath}: ${methods.length} methods, ${Object.keys(constants).length} constants, ${Object.keys(current.shapes).length} return shapes.`);
  process.exit(0);
}

const base = JSON.parse(readFileSync(snapshotPath, 'utf8'));
const problems = [];
if (runError) problems.push(`calling the existing API threw: ${runError.message}`);

for (const m of base.methods) {
  if (!methods.includes(m)) problems.push(`method removed: ${m}()`);
}
for (const [k, v] of Object.entries(base.constants)) {
  if (!(k in constants)) problems.push(`constant removed: ${k}`);
  else if (constants[k] !== v) problems.push(`constant changed: ${k} was ${v}, now ${constants[k]}`);
}
// An object shape may gain keys; anything else must match exactly.
function compatible(oldS, newS) {
  if (typeof oldS === 'string' || typeof newS === 'string') return oldS === newS;
  if (Array.isArray(oldS) !== Array.isArray(newS)) return false;
  if (Array.isArray(oldS)) return oldS.length === newS.length && oldS.every((s, i) => compatible(s, newS[i]));
  return Object.keys(oldS).every((k) => k in newS && compatible(oldS[k], newS[k]));
}
for (const [m, oldShapes] of Object.entries(base.shapes)) {
  const newShapes = current.shapes[m];
  if (!newShapes) { problems.push(`return shape no longer observed: ${m}()`); continue; }
  for (const o of oldShapes) {
    const parsed = JSON.parse(o);
    if (!newShapes.some((n) => compatible(parsed, JSON.parse(n)))) {
      problems.push(`return shape changed: ${m}() was ${o}, now ${newShapes.join(' | ')}`);
    }
  }
}

const added = methods.filter((m) => !base.methods.includes(m));
console.log('\n=== Public API compatibility ===');
console.log(`methods: ${methods.length} (baseline ${base.methods.length}${added.length ? `, added: ${added.join(', ')}` : ''})`);
console.log(`constants: ${Object.keys(constants).length} (baseline ${Object.keys(base.constants).length})`);
console.log(`return shapes checked: ${Object.keys(base.shapes).length}`);
if (problems.length) {
  console.log('\nBREAKING CHANGES:');
  problems.forEach((p) => console.log('  ✗ ' + p));
  process.exit(1);
}
console.log('✅ No breaking changes against the baseline.');
