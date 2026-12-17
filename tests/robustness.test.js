#!/usr/bin/env node
/**
 * Memory-safety and bad-input tests.
 *
 * Every buffer the wrapper allocates is followed by guard bytes, and is filled
 * with a known pattern. That detects C writing past a buffer, uninitialized
 * memory in results, and buffers that are never freed.
 *
 *   node tests/robustness.test.js
 *
 * SWE_SRC=/path/to/swisseph.js overrides the module under test.
 */
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = new URL('..', import.meta.url);
const srcUrl = process.env.SWE_SRC ? pathToFileURL(process.env.SWE_SRC).href : new URL('src/swisseph.js', root).href;
const { default: SwissEph } = await import(srcUrl);

let failed = 0;
function check(condition, message, detail = '') {
  if (!condition) failed++;
  console.log(`  ${condition ? '✓' : '✗'} ${message}${condition || !detail ? '' : ` (${detail})`}`);
}
function attempt(fn) {
  try { return { value: fn() }; } catch (error) { return { error }; }
}
async function create() {
  const swe = new SwissEph();
  await swe.initSwissEph();
  return swe;
}

const J = 2451545;
const geo = [85, 27, 1300];
const atm = [1013.25, 15, 50, 0.25];
const obs = [36, 1, 1, 1, 0, 0];
const SWI = 2;

console.log('\nBuffers: no overrun, no uninitialized output, no leak');
const swe = await create();
const M = swe.SweModule;
const PATTERN = 0x5a5a5a5a;
const PATTERN_DOUBLE = new Float64Array(new Int32Array([PATTERN, PATTERN]).buffer)[0];
const GUARD = 1024;
const live = new Map();
let overrun = 0;
const { _malloc: malloc, _free: free } = M;
M._malloc = (n) => {
  const size = (n + 7) & ~7;
  const ptr = malloc(size + GUARD);
  M.HEAP32.fill(PATTERN, ptr >> 2, (ptr + size + GUARD) >> 2);
  live.set(ptr, size);
  return ptr;
};
M._free = (ptr) => {
  if (live.has(ptr)) {
    const start = (ptr + live.get(ptr)) >> 2;
    if (M.HEAP32.subarray(start, start + GUARD / 4).some((v) => v !== PATTERN)) overrun++;
    live.delete(ptr);
  }
  free(ptr);
};
function hasPattern(value) {
  if (value === PATTERN_DOUBLE || value === PATTERN) return true;
  return value !== null && typeof value === 'object' && Object.values(value).some(hasPattern);
}
const cases = [
  ...['P', 'G', 'O'].flatMap((h) => [
    ['houses', J, 27, 85, h], ['houses', J, 70, 85, h], ['houses_ex', J, 0, 27, 85, h], ['houses_ex2', J, 0, 27, 85, h],
    ['houses_armc', 100, 27, 23.4, h], ['houses_armc_ex2', 100, 27, 23.4, h],
  ]),
  ['houses', J, 27, 85, 'I'], ['houses_armc', 100, 27, 23.4, 'I', -23], ['house_pos', 100, 27, 23.4, 'P', 50, 0],
  ['calc', J, 1, 258], ['calc_ut', J, 1, 258], ['calc_ut', J, -99, SWI], ['calc_pctr', J, 4, 5, SWI],
  ['pheno', J, 1, SWI], ['pheno_ut', J, 1, SWI], ['pheno_ut', J, -99, SWI],
  ['fixstar', 'Sirius', J, SWI], ['fixstar2_ut', 'Sirius', J, SWI], ['fixstar_mag', 'Sirius'], ['fixstar2_mag', 'Sirius'],
  ...[[2, ''], [0, 'Regulus']].flatMap(([p, star]) => [
    ['rise_trans', J, p, star, SWI, 1, geo, 1013, 15], ['rise_trans_true_hor', J, p, star, SWI, 1, geo, 1013, 15, 0],
    ['gauquelin_sector', J, p, star, SWI, 0, geo, 1013, 15], ['lun_occult_where', J, p, star, SWI],
    ['lun_occult_when_loc', J, p, star, SWI, geo, 0], ['lun_occult_when_glob', J, p, star, SWI, 0, 0],
  ]),
  ['rise_trans', J, 0, '', SWI, 1, [85, 27], 1013, 15],
  ['sol_eclipse_where', J, SWI], ['sol_eclipse_how', J, SWI, geo], ['sol_eclipse_when_loc', J, SWI, geo, 0], ['sol_eclipse_when_glob', J, SWI, 0, 0],
  ['lun_eclipse_how', J, SWI, geo], ['lun_eclipse_when', J, SWI, 0, 0], ['lun_eclipse_when_loc', J, SWI, geo, 0],
  ['heliacal_ut', J, geo, atm, obs, 'venus', 1, SWI], ['heliacal_pheno_ut', J, geo, atm, obs, 'Sirius', 1, SWI], ['vis_limit_mag', J + 0.2, geo, atm, obs, 'Sirius', SWI],
  ['nod_aps', J, 4, SWI, 1], ['nod_aps_ut', J, -99, SWI, 1], ['get_orbital_elements', J, 4, SWI], ['orbit_max_min_true_distance', J, 4, SWI],
  ['solcross', 0, J, SWI], ['mooncross_ut', 0, J, SWI], ['mooncross_node', J, SWI], ['helio_cross', 4, 0, J, SWI, 0],
  ['utc_to_jd', 2000, 1, 1, 12, 0, 0, 1], ['utc_to_jd', 2000, 2, 30, 12, 0, 0, 1], ['date_conversion', 2000, 1, 1, 12, 'g'],
  ['jdet_to_utc', J, 1], ['jdut1_to_utc', J, 1], ['utc_time_zone', 2000, 1, 1, 12, 0, 0, 5.75], ['revjul', J, 1],
  ['time_equ', J], ['lat_to_lmt', J, 10], ['lmt_to_lat', J, 10], ['deltat_ex', J, SWI], ['get_ayanamsa_ex', J, SWI], ['get_ayanamsa_ex_ut', J, SWI],
  ['cotrans', [1, 2, 1], 23], ['cotrans', [1, 2], 23], ['cotrans_sp', [1, 2, 1, 1, 1, 1], 23], ['split_deg', 1.5, 0],
  ['azalt', J, 0, geo, 1013, 15, [1, 2]], ['azalt_rev', J, 0, geo, [1, 2]], ['refrac_extended', 1, 0, 1013, 15, 0.0065, 0],
  ['get_current_file_data', 0], ['get_current_file_data', 9], ['get_astro_models', 0], ['get_planet_name', 1], ['version'], ['cs2degstr', 360000],
];
for (const [method, ...args] of cases) {
  overrun = 0;
  const { value, error } = attempt(() => swe[method](...args));
  const expectError = args.includes(-99) || (method === 'utc_to_jd' && args[1] === 2);
  const problems = [error && !expectError && `threw ${error.message}`, overrun && 'buffer overrun', hasPattern(value) && 'uninitialized output', live.size && 'leak'].filter(Boolean);
  live.clear();
  check(!problems.length, `${method}(${JSON.stringify(args).slice(1, -1)})`, problems.join(', '));
}
M._malloc = malloc;
M._free = free;

console.log('\nHouses');
const fresh = await create();
const gauquelin = attempt(() => fresh.houses(J, 27, 85, 'G'));
check(gauquelin.value?.cusps.length === 37 && gauquelin.value.cusps.slice(1).every((c) => c > 0), "system 'G' returns 36 sectors", gauquelin.error?.message);
const a = await create();
a.houses(J, 70, 85, 'P');
check(/Porphyry/.test(a.getLastError()), 'Placidus at latitude 70: getLastError() reports Porphyry');
a.houses(J, 27, 85, 'P');
check(a.getLastError() === '', 'a normal call clears it');
const sunshine = a.houses(J, 27, 85, 'I');
const armc = attempt(() => a.houses_armc(sunshine.ascmc[2], 27, 23.4376767, 'I', sunshine.ascmc[9]));
check(armc.value?.cusps.every((c, i) => Math.abs(c - sunshine.cusps[i]) < 1e-4), "houses_armc 'I' with the Sun's declination matches houses 'I'");
check(attempt(() => a.houses_armc(100, 27, 23.4, 'I')).error, "houses_armc 'I' without it throws");

console.log('\nErrors are reported');
for (const calendar of ['g', 'G', 'gregorian', 1]) check(a.date_conversion(2000, 1, 1, 12, calendar) === J, `date_conversion accepts ${calendar}`);
for (const calendar of ['j', 'julian', 0]) check(a.date_conversion(2000, 1, 1, 12, calendar) === J + 13, `date_conversion accepts ${calendar}`);
check(attempt(() => a.date_conversion(2000, 1, 1, 12, 'x')).error && a.getLastError().includes('calendar'), 'date_conversion rejects other calendars');
a.date_conversion(2000, 1, 1, 12, 'g');
check(a.getLastError() === '', 'date_conversion clears getLastError() on success');
const arrayLike = (list) => ({ ...list, length: list.length });
check(a.heliacal_ut(J, arrayLike(geo), arrayLike(atm), arrayLike(obs), 'venus', 1, SWI)?.[0] > J, 'heliacal_ut accepts plain array-like objects');
const FAR = 1e9; // no ephemeris covers this date
for (const [method, ...args] of [
  ['date_conversion', 2000, 2, 30, 12, 'g'], ['time_equ', FAR], ['solcross', 0, FAR, SWI], ['solcross_ut', 0, FAR, SWI], ['mooncross', 0, FAR, SWI],
  ['mooncross_ut', 0, FAR, SWI], ['mooncross_node', FAR, SWI], ['mooncross_node_ut', FAR, SWI], ['solcross', 0, J, SWI | 8],
]) {
  // SEFLG_HELCTR made solcross loop forever, so do not run it on old builds.
  if (process.env.SWE_SRC && args[2] === (SWI | 8)) continue;
  a.calc_ut(J, 1, SWI); // clears getLastError()
  check(attempt(() => a[method](...args)).error && a.getLastError(), `${method}(${args}) throws`);
}
for (const [method, ...args] of [
  ['rise_trans', 2451716, 0, '', SWI, 1, [20, 80, 0], 1013, 15], ['pheno', J, -99, SWI], ['sol_eclipse_where', FAR, SWI],
  ['get_orbital_elements', J, 0, SWI], ['heliacal_ut', J, geo, atm, obs, 'Nope', 1, SWI], ['calc_pctr', FAR, 4, 5, SWI],
]) {
  a.calc_ut(J, 1, SWI); // clears getLastError()
  check(a[method](...args) === null && a.getLastError() !== '', `${method}: null result sets getLastError()`);
}
check(a.date_conversion(2000, 1, 1, 12, a.SE_GREG_CAL) === J, 'date_conversion accepts SE_GREG_CAL');
check(a.calc_ut(String(J), 1, SWI)[0] === a.calc_ut(J, 1, SWI)[0], 'numeric strings still work');

a.set_astro_models('0,0,0,1,0,0,0,0', 0);
const models = a.get_astro_models(0).models;
check(models.startsWith('0,0,0,1,') && a.get_astro_models(0).models === models, 'get_astro_models reports the models without resetting them', models);

// These looped forever before; a regression shows up as a hang.
if (!process.env.SWE_SRC) {
  console.log('\nInvalid numbers do not hang');
  for (const bad of [NaN, Infinity, undefined, 1e20, -1e300]) {
    for (const [method, ...args] of [
      ['solcross', bad, J, SWI], ['solcross_ut', 0, bad, SWI], ['mooncross', bad, J, SWI], ['mooncross_node', bad, SWI], ['helio_cross', 4, bad, J, SWI, 0],
      ['sol_eclipse_when_glob', bad, SWI, 0, 0], ['sol_eclipse_when_loc', bad, SWI, geo, 0], ['lun_eclipse_when', bad, SWI, 0, 0], ['lun_eclipse_when_loc', bad, SWI, geo, 0],
      ['lun_occult_when_glob', bad, 2, '', SWI, 0, 0], ['lun_occult_when_loc', J, 2, '', SWI, [bad, 27, 0], 0], ['rise_trans', bad, 0, '', SWI, 1, geo, 1013, 15],
    ]) {
      const r = attempt(() => a[method](...args));
      check((r.error || r.value === null) && /finite|out of range/.test(a.getLastError()), `${method}(${bad})`);
    }
  }
  for (const [method, ...args] of [
    ['helio_cross', -1, 0, J, SWI, 1], ['helio_cross_ut', -1, 0, J, SWI, 1], ['lun_occult_when_glob', J, 1, '', SWI, 0, 0], ['lun_occult_when_glob', J, 14, '', SWI, 0, 0],
    ['lun_occult_when_loc', J, 1, '', SWI, geo, 0], ['heliacal_ut', J, [0, 1e9, 0], atm, obs, 'Venus', 1, SWI],
  ]) {
    a.calc_ut(J, 1, SWI); // clears getLastError()
    check(a[method](...args) === null && a.getLastError() !== '', `${method}(${args.slice(0, 3)}) returns null`);
  }

  console.log('\nLoading and closing');
  check(!attempt(() => new SwissEph().close()).error, 'close() before initSwissEph() does nothing');
  const dir = mkdtempSync(join(tmpdir(), 'swisseph-wasm-'));
  try {
    for (const part of ['src', 'wasm', 'package.json']) cpSync(fileURLToPath(new URL(part, root)), join(dir, part), { recursive: true });
    writeFileSync(join(dir, 'wasm/swisseph.data'), '<!DOCTYPE html>');
    const { default: Broken } = await import(pathToFileURL(join(dir, 'src/swisseph.js')).href);
    const error = await new Broken().initSwissEph().then(() => null, (e) => e);
    check(error?.message.includes('not a valid swisseph.data'), 'initSwissEph() rejects a wrong swisseph.data', error?.message ?? 'resolved');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log('\nConstants match swephexp.h');
const header = readFileSync(new URL('deps/swisseph/swephexp.h', root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const wrong = [];
let compared = 0;
for (const [, name, literal, shift] of header.matchAll(/^#\s*define\s+(SE\w*)\s+(?:(-?[\d.]+)|\(1\s*<<\s*(\d+)\))\s*(?:\/\/.*)?$/gm)) {
  if (!(name in a)) continue;
  compared++;
  const expected = shift ? 2 ** Number(shift) : Number(literal);
  if (a[name] !== expected) wrong.push(`${name}: ${a[name]}, C has ${expected}`);
}
check(compared > 100 && !wrong.length, `${compared} constants compared`, wrong.join('; '));

console.log(failed ? `\n❌ ${failed} check(s) failed\n` : '\n✅ All checks passed\n');
process.exit(failed ? 1 : 0);
