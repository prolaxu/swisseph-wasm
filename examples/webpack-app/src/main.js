import './style.css';
import SwissEph from 'swisseph-wasm';

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

// 123.456 -> "3°27′ Leo"
function formatLongitude(lon) {
  const deg = Math.floor(lon % 30);
  const min = Math.floor(((lon % 30) - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′ ${SIGNS[Math.floor(lon / 30)]}`;
}

const $ = (id) => document.getElementById(id);

// Default the form to "now" (UTC).
$('date').value = new Date().toISOString().slice(0, 16);

const swe = new SwissEph();

function calculate() {
  const date = new Date($('date').value + 'Z'); // the input is read as UTC
  const lat = Number($('lat').value);
  const lon = Number($('lon').value);

  const hour = date.getUTCHours() + date.getUTCMinutes() / 60;
  const jd = swe.julday(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), hour);

  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED;
  const bodies = [swe.SE_SUN, swe.SE_MOON, swe.SE_MERCURY, swe.SE_VENUS, swe.SE_MARS,
    swe.SE_JUPITER, swe.SE_SATURN, swe.SE_URANUS, swe.SE_NEPTUNE, swe.SE_PLUTO, swe.SE_TRUE_NODE];

  $('planets').replaceChildren(...bodies.map((body) => {
    const [tropical, , , speed] = swe.calc_ut(jd, body, flags);
    const [sidereal] = swe.calc_ut(jd, body, flags | swe.SEFLG_SIDEREAL);
    const row = document.createElement('tr');
    for (const text of [
      swe.get_planet_name(body) + (speed < 0 ? ' ℞' : ''),
      formatLongitude(tropical),
      formatLongitude(sidereal),
    ]) {
      const td = document.createElement('td');
      td.textContent = text;
      row.append(td);
    }
    return row;
  }));

  // cusps[1..12]; ascmc[0] = Ascendant, ascmc[1] = MC
  const { cusps, ascmc } = swe.houses(jd, lat, lon, 'P');
  $('houses').replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${i + 1}</td><td>${formatLongitude(cusps[i + 1])}</td>`;
    return row;
  }));
  $('asc').textContent = formatLongitude(ascmc[0]);
  $('mc').textContent = formatLongitude(ascmc[1]);
  $('jd').textContent = jd.toFixed(5);
  $('result').hidden = false;
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  calculate();
});

try {
  const t0 = performance.now();
  await swe.initSwissEph();
  $('status').textContent = `Ready — loaded in ${Math.round(performance.now() - t0)} ms.`;
  $('submit').disabled = false;
  $('submit').textContent = 'Calculate';
  calculate();
} catch (err) {
  $('status').textContent = `Failed to load: ${err.message}`;
  $('status').classList.add('error');
}
