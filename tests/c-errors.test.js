#!/usr/bin/env node
/**
 * Regression test for issue #9: errors and warnings reported by the C library
 * must reach the caller.
 *
 * Each case first calls the C function directly to prove that C reports the
 * problem, then checks that the wrapper passes it on.
 *
 *   node tests/c-errors.test.js
 */
import SwissEph from '../src/swisseph.js';

const swe = new SwissEph();
await swe.initSwissEph();
const M = swe.SweModule;
const FLAGS = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED;

let failed = 0;
function check(condition, message, detail = '') {
  if (!condition) failed++;
  console.log(`  ${condition ? '✓' : '✗'} ${message}${condition || !detail ? '' : `\n      got: ${detail}`}`);
}

// Call a C function whose last two arguments are (double *out, char *serr).
function raw(fn, args) {
  const out = M._malloc(48);
  const serr = M._malloc(256);
  M.HEAP32[serr >> 2] = 0;
  const ret = M.ccall(fn, 'number', Array(args.length + 2).fill('number'), [...args, out, serr]);
  const text = M.UTF8ToString(serr);
  M._free(out);
  M._free(serr);
  return { ret, serr: text };
}

function attempt(fn) {
  try { return { value: fn() }; } catch (error) { return { error }; }
}

console.log('\nEphemeris fallback is visible (bundled files cover 1800-2399)');
for (const year of [1799, 1800, 2399, 2400]) {
  const jd = swe.julday(year, 6, 1, 0);
  const expectFallback = year < 1800 || year > 2399;
  for (const method of ['calc_ut', 'calc']) {
    const c = raw(`swe_${method}`, [jd, swe.SE_MOON, FLAGS]);
    check(((c.ret & swe.SEFLG_MOSEPH) !== 0) === expectFallback, `C ${method} ${year}: retflag ${c.ret}`);
    swe[method](jd, swe.SE_MOON, FLAGS);
    const warning = swe.getLastError();
    check(warning.includes('Moshier') === expectFallback,
      `${method} ${year}: getLastError() ${expectFallback ? 'reports the Moshier fallback' : 'is clean'}`,
      JSON.stringify(warning));
    const ex = swe[`${method}_ex`](jd, swe.SE_MOON, FLAGS);
    const plain = Object.values(swe[method](jd, swe.SE_MOON, FLAGS));
    check(ex.retflag === c.ret && ex.warning.includes('Moshier') === expectFallback,
      `${method}_ex ${year}: returns retflag and warning`, JSON.stringify(ex));
    check(ex.xx.length === 6 && ex.xx.every((v, i) => v === plain[i]), `${method}_ex ${year}: same position as ${method}`);
  }
}

console.log('\ngetLastError() is cleared by a successful calc');
for (const method of ['calc_ut', 'calc']) {
  attempt(() => swe[method](2451545, -99, FLAGS));
  check(swe.getLastError() !== '', `${method}: invalid body sets getLastError()`);
  swe[method](2451545, swe.SE_MOON, FLAGS);
  check(swe.getLastError() === '', `${method}: next success clears it`, JSON.stringify(swe.getLastError()));
}

console.log('\nutc_to_jd rejects invalid input');
for (const args of [[2023, 2, 30, 12, 0, 0], [2023, 13, 1, 0, 0, 0], [2023, 6, 15, 23, 59, 60]]) {
  const c = raw('swe_utc_to_jd', [...args, 1]);
  check(c.ret < 0, `C utc_to_jd(${args}): ${c.serr}`);
  swe.utc_to_jd(2000, 1, 1, 12, 0, 0, 1); // makes a stale result recognisable
  const r = attempt(() => swe.utc_to_jd(...args, 1));
  check(r.error?.message.includes(c.serr), `utc_to_jd(${args}) throws the C message`, r.error?.message ?? JSON.stringify(r.value));
}
const leap = attempt(() => swe.utc_to_jd(2016, 12, 31, 23, 59, 60, 1));
check(Math.abs(leap.value?.julianDayUT - 2457754.5) < 1e-4, 'utc_to_jd still accepts a real leap second');

console.log('\nlat_to_lmt / lmt_to_lat reject out-of-range dates');
for (const method of ['lat_to_lmt', 'lmt_to_lat']) {
  const c = raw(`swe_${method}`, [1e9, 10]);
  check(c.ret < 0, `C ${method}(1e9): ret ${c.ret} ${c.serr}`);
  const r = attempt(() => swe[method](1e9, 10));
  check(r.error !== undefined, `${method}(1e9) throws`, String(r.value));
}

console.log(failed ? `\n❌ ${failed} check(s) failed\n` : '\n✅ All checks passed\n');
process.exit(failed ? 1 : 0);
