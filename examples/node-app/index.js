// Minimal Node.js app using swisseph-wasm.
//
//   npm install
//   npm start                                        # chart for right now, Kathmandu
//   node index.js 1990-05-15T14:30:00Z 40.7128 -74.0060   # date (ISO, UTC), latitude, longitude

import SwissEph from 'swisseph-wasm';

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

// 123.456 -> "3°27' Leo"
function formatLongitude(lon) {
  const sign = SIGNS[Math.floor(lon / 30)];
  const deg = Math.floor(lon % 30);
  const min = Math.floor(((lon % 30) - deg) * 60);
  return `${String(deg).padStart(2)}°${String(min).padStart(2, '0')}' ${sign}`;
}

const [dateArg, latArg, lonArg] = process.argv.slice(2);
const date = dateArg ? new Date(dateArg) : new Date();
const latitude = latArg ? Number(latArg) : 27.7172;   // Kathmandu
const longitude = lonArg ? Number(lonArg) : 85.3240;
if (Number.isNaN(date.getTime()) || Number.isNaN(latitude) || Number.isNaN(longitude)) {
  console.error('Usage: node index.js [ISO-date] [latitude] [longitude]');
  process.exit(1);
}

const swe = new SwissEph();
try {
  await swe.initSwissEph();

  // Julian Day in UT from a JS Date
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const jd = swe.julday(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), hour);

  console.log(`Chart for ${date.toISOString()} at ${latitude}, ${longitude}`);
  console.log(`Julian Day (UT): ${jd.toFixed(6)}\n`);

  // Planets: tropical and sidereal (Lahiri ayanamsa)
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED;
  const bodies = [swe.SE_SUN, swe.SE_MOON, swe.SE_MERCURY, swe.SE_VENUS, swe.SE_MARS,
    swe.SE_JUPITER, swe.SE_SATURN, swe.SE_URANUS, swe.SE_NEPTUNE, swe.SE_PLUTO, swe.SE_TRUE_NODE];

  console.log('Planet       Tropical          Sidereal (Lahiri)   Speed');
  for (const body of bodies) {
    const [lon, , , speed] = swe.calc_ut(jd, body, flags);
    const [sidLon] = swe.calc_ut(jd, body, flags | swe.SEFLG_SIDEREAL);
    const name = swe.get_planet_name(body);
    const retro = speed < 0 ? ' R' : '';
    console.log(`${name.padEnd(12)} ${formatLongitude(lon).padEnd(17)} ${formatLongitude(sidLon).padEnd(19)} ${speed.toFixed(4)}${retro}`);
  }

  // Houses (Placidus). cusps[1..12]; ascmc[0] = Ascendant, ascmc[1] = MC.
  const { cusps, ascmc } = swe.houses(jd, latitude, longitude, 'P');
  console.log(`\nAscendant: ${formatLongitude(ascmc[0])}`);
  console.log(`MC:        ${formatLongitude(ascmc[1])}\n`);
  console.log('Houses (Placidus)');
  for (let i = 1; i <= 12; i++) {
    console.log(`  ${String(i).padStart(2)}  ${formatLongitude(cusps[i])}`);
  }
} catch (err) {
  console.error('Calculation failed:', err.message);
  process.exitCode = 1;
} finally {
  swe.close();
}
