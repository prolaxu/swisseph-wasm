#!/usr/bin/env node
/**
 * Standalone test runner for Swiss Ephemeris WASM
 * Bypasses Jest to avoid WASM module caching issues
 */

import SwissEph from '../src/swisseph.js';
import { readFileSync } from 'fs';
import { runChecks } from '../verification/checks.js';

const TOLERANCE = 0.0001; // Realistic tolerance for astronomical calculations

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${message}`);
  } else {
    failedTests++;
    console.log(`  ✗ ${message}`);
  }
}

function assertClose(actual, expected, message) {
  const diff = Math.abs(actual - expected);
  assert(diff < TOLERANCE, `${message} (expected: ${expected}, got: ${actual}, diff: ${diff})`);
}

function assertEqual(actual, expected, message) {
  assert(actual === expected, `${message} (expected: ${expected}, got: ${actual})`);
}

async function runTests() {
  console.log('\n=== Swiss Ephemeris WASM - Complete Test Suite ===\n');
  
  const swisseph = new SwissEph();
  await swisseph.initSwissEph();
  
  const cOutputs = JSON.parse(readFileSync('./verification/reference.json', 'utf8'));
  
  console.log('📅 Date/Time Functions (12 methods)');
  assertClose(swisseph.julday(2000, 1, 1, 12.0), cOutputs.date_time.julday, 'julday');
  
  const revjul = swisseph.revjul(2451545.0, 1);
  assertEqual(revjul.year, cOutputs.date_time.revjul.year, 'revjul.year');
  assertEqual(revjul.month, cOutputs.date_time.revjul.month, 'revjul.month');
  assertEqual(revjul.day, cOutputs.date_time.revjul.day, 'revjul.day');
  assertClose(revjul.hour, cOutputs.date_time.revjul.hour, 'revjul.hour');
  
  assertClose(swisseph.date_conversion(2000, 1, 1, 12.0, 'g'), cOutputs.date_time.date_conversion.jd, 'date_conversion');
  
  const utc_jd = swisseph.utc_to_jd(2000, 1, 1, 12, 0, 0, 1);
  assertClose(utc_jd.julianDayET, cOutputs.date_time.utc_to_jd.et, 'utc_to_jd.et');
  assertClose(utc_jd.julianDayUT, cOutputs.date_time.utc_to_jd.ut, 'utc_to_jd.ut');
  
  const jdet = swisseph.jdet_to_utc(2451545.0, 1);
  assertEqual(jdet.year, cOutputs.date_time.jdet_to_utc.year, 'jdet_to_utc.year');
  
  const jdut1 = swisseph.jdut1_to_utc(2451545.0, 1);
  assertEqual(jdut1.year, cOutputs.date_time.jdut1_to_utc.year, 'jdut1_to_utc.year');
  
  const utc_tz = swisseph.utc_time_zone(2000, 1, 1, 12, 0, 0, 1.0);
  assertEqual(utc_tz.year, cOutputs.date_time.utc_time_zone.year, 'utc_time_zone.year');
  assertEqual(utc_tz.hour, cOutputs.date_time.utc_time_zone.hour, 'utc_time_zone.hour');
  
  assertClose(swisseph.deltat(2451545.0), cOutputs.date_time.deltat, 'deltat');
  assertClose(swisseph.time_equ(2451545.0), cOutputs.date_time.time_equ, 'time_equ');
  assertClose(swisseph.sidtime(2451545.0), cOutputs.date_time.sidtime, 'sidtime');
  assertClose(swisseph.sidtime0(2451545.0, 23.44, 0), cOutputs.date_time.sidtime0, 'sidtime0');
  assertEqual(swisseph.day_of_week(2451545.0), cOutputs.date_time.day_of_week, 'day_of_week');
  
  console.log('\n🌍 Planetary Calculations (3 methods)');
  const calc_sun = swisseph.calc(2451545.0, swisseph.SE_SUN, swisseph.SEFLG_SWIEPH);
  assertClose(calc_sun.longitude, cOutputs.planets.calc_sun.lon, 'calc.sun.longitude');
  assertClose(calc_sun.latitude, cOutputs.planets.calc_sun.lat, 'calc.sun.latitude');
  
  const calc_moon = swisseph.calc_ut(2451545.0, swisseph.SE_MOON, swisseph.SEFLG_SWIEPH);
  assertClose(calc_moon[0], cOutputs.planets.calc_ut_moon.lon, 'calc_ut.moon.longitude');
  assertClose(calc_moon[1], cOutputs.planets.calc_ut_moon.lat, 'calc_ut.moon.latitude');
  
  assert(swisseph.get_planet_name(swisseph.SE_SUN).includes('Sun'), 'get_planet_name');
  
  console.log('\n🏠 Houses (6 methods)');
  const houses = swisseph.houses(2451545.0, 47.0, 8.0, 'P');
  assertClose(houses.cusps[1], cOutputs.houses.houses.cusp1, 'houses.cusp1');
  assertClose(houses.ascmc[0], cOutputs.houses.houses.asc, 'houses.asc');
  
  const houses_ex = swisseph.houses_ex(2451545.0, swisseph.SEFLG_SWIEPH, 47.0, 8.0, 'P');
  assertClose(houses_ex.cusps[1], cOutputs.houses.houses_ex.cusp1, 'houses_ex.cusp1');
  
  const houses_ex2 = swisseph.houses_ex2(2451545.0, swisseph.SEFLG_SWIEPH, 47.0, 8.0, 'P');
  assertClose(houses_ex2.cusps[1], cOutputs.houses.houses_ex2.cusp1, 'houses_ex2.cusp1');
  
  const houses_armc = swisseph.houses_armc(12.0, 47.0, 23.44, 'P');
  assertClose(houses_armc.cusps[1], cOutputs.houses.houses_armc.cusp1, 'houses_armc.cusp1');
  
  const houses_armc_ex2 = swisseph.houses_armc_ex2(12.0, 47.0, 23.44, 'P');
  assertClose(houses_armc_ex2.cusps[1], cOutputs.houses.houses_armc_ex2.cusp1, 'houses_armc_ex2.cusp1');
  
  assertClose(swisseph.house_pos(12.0, 47.0, 23.44, 'P', 100.0, 0.0), cOutputs.houses.house_pos, 'house_pos');
  
  console.log('\n🔢 Math Functions (12 methods)');
  assertClose(swisseph.degnorm(370.0), cOutputs.math.degnorm, 'degnorm');
  assertClose(swisseph.radnorm(2 * Math.PI + 0.1), cOutputs.math.radnorm, 'radnorm');
  assertClose(swisseph.rad_midp(0.1, 6.2), cOutputs.math.rad_midp, 'rad_midp');
  assertClose(swisseph.deg_midp(10.0, 350.0), cOutputs.math.deg_midp, 'deg_midp');
  
  const split = swisseph.split_deg(123.456, swisseph.SE_SPLIT_DEG_ROUND_SEC);
  assertEqual(split.degree, cOutputs.math.split_deg.deg, 'split_deg.degree');
  assertEqual(split.min, cOutputs.math.split_deg.min, 'split_deg.min');
  assertEqual(split.second, cOutputs.math.split_deg.sec, 'split_deg.second');
  
  assertEqual(swisseph.csnorm(370.0), cOutputs.math.csnorm, 'csnorm');
  assertEqual(swisseph.difcsn(10.0, 350.0), cOutputs.math.difcsn, 'difcsn');
  assertClose(swisseph.difdegn(10.0, 350.0), cOutputs.math.difdegn, 'difdegn');
  assertEqual(swisseph.difcs2n(10.0, 350.0), cOutputs.math.difcs2n, 'difcs2n');
  assertClose(swisseph.difdeg2n(10.0, 350.0), cOutputs.math.difdeg2n, 'difdeg2n');
  assertClose(swisseph.difrad2n(0.1, 6.2), cOutputs.math.difrad2n, 'difrad2n');
  assertEqual(swisseph.d2l(123.456), cOutputs.math.d2l, 'd2l');
  
  console.log('\n🌟 Ayanamsa (5 methods)');
  swisseph.set_sid_mode(swisseph.SE_SIDM_LAHIRI, 0, 0);
  assertClose(swisseph.get_ayanamsa(2451545.0), cOutputs.ayanamsa.get_ayanamsa, 'get_ayanamsa');
  assertClose(swisseph.get_ayanamsa_ut(2451545.0), cOutputs.ayanamsa.get_ayanamsa_ut, 'get_ayanamsa_ut');
  assertClose(swisseph.get_ayanamsa_ex(2451545.0, swisseph.SEFLG_SWIEPH), cOutputs.ayanamsa.get_ayanamsa_ex, 'get_ayanamsa_ex');
  assertClose(swisseph.get_ayanamsa_ex_ut(2451545.0, swisseph.SEFLG_SWIEPH), cOutputs.ayanamsa.get_ayanamsa_ex_ut, 'get_ayanamsa_ex_ut');
  assert(swisseph.get_ayanamsa_name(swisseph.SE_SIDM_LAHIRI).includes('Lahiri'), 'get_ayanamsa_name');
  
  console.log('\n🌙 Phenomena (2 methods)');
  const pheno = swisseph.pheno(2451545.0, swisseph.SE_MOON, swisseph.SEFLG_SWIEPH);
  assertClose(pheno[0], cOutputs.phenomena.pheno.phase_angle, 'pheno.phase_angle');
  
  const pheno_ut = swisseph.pheno_ut(2451545.0, swisseph.SE_MOON, swisseph.SEFLG_SWIEPH);
  assertClose(pheno_ut[0], cOutputs.phenomena.pheno_ut.phase_angle, 'pheno_ut.phase_angle');
  
  console.log('\n📌 Version (1 method)');
  const ver = swisseph.version();
  assert(typeof ver === 'string' && ver.length > 0, 'version returns string');

  console.log('\n🌗 Eclipses / occultations / rise-set (exercised)');
  const geo = [8.0, 47.0, 400.0];
  const rt = swisseph.rise_trans(2451545.0, swisseph.SE_SUN, '', swisseph.SEFLG_SWIEPH, swisseph.SE_CALC_RISE, geo, 1013.25, 15.0);
  assert(rt instanceof Float64Array && rt[0] > 2451545, 'rise_trans returns event time');
  const rth = swisseph.rise_trans_true_hor(2451545.0, swisseph.SE_SUN, '', swisseph.SEFLG_SWIEPH, swisseph.SE_CALC_RISE, geo, 1013.25, 15.0, 0.0);
  assert(rth instanceof Float64Array, 'rise_trans_true_hor returns array');
  const seg = swisseph.sol_eclipse_when_glob(2451545.0, swisseph.SEFLG_SWIEPH, 0, 0);
  assert(seg && seg.tret[0] > 2451545, 'sol_eclipse_when_glob finds eclipse');
  const solJd = seg.tret[0];
  assert(swisseph.sol_eclipse_where(solJd, swisseph.SEFLG_SWIEPH)?.geopos instanceof Float64Array, 'sol_eclipse_where returns geopos');
  assert(swisseph.sol_eclipse_how(solJd, swisseph.SEFLG_SWIEPH, geo)?.attr instanceof Float64Array, 'sol_eclipse_how returns attr');
  const leg = swisseph.lun_eclipse_when(2451545.0, swisseph.SEFLG_SWIEPH, 0, 0);
  assert(leg && leg.tret[0] > 2451545, 'lun_eclipse_when finds eclipse');
  assert(swisseph.lun_eclipse_how(leg.tret[0], swisseph.SEFLG_SWIEPH, geo)?.attr instanceof Float64Array, 'lun_eclipse_how returns attr');

  console.log('\n⚙️  Setters take effect');
  const J2000 = 2451545.0;
  const moon = () => swisseph.calc_ut(J2000, swisseph.SE_MOON, swisseph.SEFLG_SWIEPH | swisseph.SEFLG_TOPOCTR)[0];
  swisseph.set_topo(8.0, 47.0, 400.0);
  const moonZurich = moon();
  swisseph.set_topo(100.0, -30.0, 0.0);
  assert(Math.abs(moon() - moonZurich) > 0.1, 'set_topo moves the topocentric Moon');
  const automaticDeltaT = swisseph.deltat(J2000);
  swisseph.set_delta_t_userdef(0.5);
  assertEqual(swisseph.deltat(J2000), 0.5, 'set_delta_t_userdef');
  swisseph.set_delta_t_userdef(-1e-10); // SE_DELTAT_AUTOMATIC
  assertClose(swisseph.deltat(J2000), automaticDeltaT, 'set_delta_t_userdef(automatic) restores Delta T');
  swisseph.set_tid_acc(-20);
  assertEqual(swisseph.get_tid_acc(), -20, 'set_tid_acc');
  swisseph.set_tid_acc(999999); // SE_TIDAL_AUTOMATIC
  swisseph.set_ephe_path('/missing');
  assert(swisseph.calc_ut_ex(J2000, swisseph.SE_SUN, swisseph.SEFLG_SWIEPH).retflag & swisseph.SEFLG_MOSEPH, 'set_ephe_path(wrong path) falls back to Moshier');
  swisseph.set_ephe_path('sweph');
  assertEqual(swisseph.calc_ut_ex(J2000, swisseph.SE_SUN, swisseph.SEFLG_SWIEPH).retflag, swisseph.SEFLG_SWIEPH, 'set_ephe_path(sweph) restores the Swiss Ephemeris');
  // A horizon height of -100 makes C work out the dip of the horizon, which
  // depends on the lapse rate.
  const sunrise = () => swisseph.rise_trans_true_hor(J2000, swisseph.SE_SUN, '', swisseph.SEFLG_SWIEPH, swisseph.SE_CALC_RISE, [85, 27, 3000], 1013.25, 15, -100)[0];
  const defaultSunrise = sunrise();
  swisseph.set_lapse_rate(0.02);
  assert(Math.abs(sunrise() - defaultSunrise) > 1e-4, 'set_lapse_rate changes sunrise seen from a mountain');
  swisseph.set_lapse_rate(0.0065); // SE_LAPSE_RATE, the default
  assertEqual(sunrise(), defaultSunrise, 'set_lapse_rate(0.0065) restores the default');
  // Interpolated nutation differs slightly between the tabulated dates.
  const nutation = () => [0.1, 0.3, 0.5].map((d) => swisseph.calc_ut(J2000 + d, -1, swisseph.SEFLG_SWIEPH)[2]);
  const exact = nutation();
  swisseph.set_interpolate_nut(true);
  const nutationError = Math.max(...nutation().map((v, i) => Math.abs(v - exact[i])));
  assert(nutationError > 1e-9 && nutationError < 1e-6, `set_interpolate_nut(true) changes nutation slightly (${nutationError})`);
  swisseph.set_interpolate_nut(false);
  assertEqual(Math.max(...nutation().map((v, i) => Math.abs(v - exact[i]))), 0, 'set_interpolate_nut(false) restores exact nutation');
  // No JPL file is bundled, so check which file C tries to open.
  const { FS } = swisseph.SweModule;
  const fsOpen = FS.open;
  const opened = [];
  FS.open = (path, ...rest) => { opened.push(String(path?.path ?? path)); return fsOpen.call(FS, path, ...rest); };
  swisseph.set_jpl_file('my-jpl-file.eph');
  FS.open = fsOpen;
  assert(opened.some((path) => path.endsWith('my-jpl-file.eph')), `set_jpl_file passes the file name to C (opened: ${opened})`);
  assert(swisseph.get_astro_models(0).details.includes('Precession:'), 'get_astro_models returns details');

  console.log('\n🔬 Every result in verification/reference.json (native C)');
  const fresh = new SwissEph(); // the calls above changed global settings
  await fresh.initSwissEph();
  for (const { name, ok, got, expected } of runChecks(fresh, cOutputs).details) {
    assert(ok, ok ? name : `${name} (expected: ${expected}, got: ${got})`);
  }

  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 Test Results:`);
  console.log(`   Total:  ${totalTests}`);
  console.log(`   Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
  console.log(`   Failed: ${failedTests}`);
  
  if (failedTests === 0) {
    console.log('\n✅ All tests passed!\n');
    process.exit(0);
  } else {
    console.log(`\n❌ ${failedTests} test(s) failed\n`);
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test runner error:', err);
  process.exit(1);
});
