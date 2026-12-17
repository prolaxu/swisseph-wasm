/**
 * Swiss Ephemeris WebAssembly Library
 *
 * A high-precision astronomical calculation library for JavaScript,
 * compiled from the renowned Swiss Ephemeris C library to WebAssembly.
 *
 * Features:
 * - Planetary positions and velocities
 * - House calculations
 * - Time conversions (Julian Day, sidereal time)
 * - Coordinate transformations
 * - Eclipse and occultation calculations
 * - Fixed star positions
 * - And much more...
 *
 * @author prolaxu
 * @version 1.1.0-rc.1
 * @license AGPL-3.0-or-later
 *
 * IMPORTANT LICENSING INFORMATION:
 *
 * This library incorporates the Swiss Ephemeris, which is subject to dual licensing:
 *
 * 1. GNU Affero General Public License (AGPL) v3 or later
 *    - Free to use; your whole project must be AGPL-compatible
 *    - Network use counts as distribution: users of a web app/API must be
 *      offered its source code
 *
 * 2. Swiss Ephemeris Professional License (from Astrodienst AG)
 *    - Required for proprietary/commercial applications
 *    - Contact: swisseph@astro.ch
 *    - Website: https://www.astro.com/swisseph/
 *
 * For commercial use, you may need to obtain a commercial license for Swiss Ephemeris
 * from Astrodienst AG. This WebAssembly wrapper is provided under the AGPL v3.
 *
 * The author is not affiliated with Astrodienst AG and cannot provide commercial
 * licenses for Swiss Ephemeris.
 */

import WasmSwissEph from '../wasm/swisseph.js';

class SwissEph {
  // Backing store for the Emscripten module; populated by initSwissEph().
  #module;

  // Last error string written by the C library (via its serr buffer). Set by
  // methods that return null / { error } on failure; read via getLastError().
  #lastError = '';

  // #region Constants
  SE_AUNIT_TO_KM = 149597870.7;
  SE_AUNIT_TO_LIGHTYEAR = 1.5812507409819728411242766893179e-5; // = 1.0 / 63241.07708427
  SE_AUNIT_TO_PARSEC = 4.8481368110952742659276431719005e-6; // = 1.0 / 206264.8062471

  SE_MAX_STNAME = 256;

  SE_SIDBITS = 256;
  SE_SIDBIT_ECL_T0 = 256;
  SE_SIDBIT_SSY_PLANE = 512;
  SE_SIDBIT_USER_UT = 1024;

  SE_BIT_DISC_CENTER = 256;
  SE_BIT_DISC_BOTTOM = 8192;
  SE_BIT_GEOCTR_NO_ECL_LAT = 128;
  SE_BIT_NO_REFRACTION = 512;
  SE_BIT_CIVIL_TWILIGHT = 1024;
  SE_BIT_NAUTIC_TWILIGHT = 2048;
  SE_BIT_ASTRO_TWILIGHT = 4096;
  SE_BIT_FIXED_DISC_SIZE = 16384; // = 16 * 1024

  TJD_INVALID = 99999999.0;
  SIMULATE_VICTORVB = 1;

  SE_PHOTOPIC_FLAG = 0;
  SE_SCOTOPIC_FLAG = 1;
  SE_MIXEDOPIC_FLAG = 2;

  ephemeris= {
      swisseph: 2, // = SEFLG_SWIEPH
      moshier: 4, // = SEFLG_MOSEPH
      de200: "de200.eph",
      de405: "de405.eph",
      de406: "de406.eph",
      de406e: "de406e.eph",
      de414: "de414.eph",
      de421: "de421.eph",
      de422: "de422.eph",
      de430: "de430.eph",
      de431: "de431.eph",
  };

  // Calendar types
  SE_JUL_CAL = 0;
  SE_GREG_CAL = 1;

  // Planet numbers
  SE_SUN = 0;
  SE_MOON = 1;
  SE_MERCURY = 2;
  SE_VENUS = 3;
  SE_EARTH = 14;
  SE_MARS = 4;
  SE_JUPITER = 5;
  SE_SATURN = 6;
  SE_URANUS = 7;
  SE_NEPTUNE = 8;
  SE_PLUTO = 9;

  // Moon nodes
  SE_MEAN_NODE = 10;
  SE_TRUE_NODE = 11;
  SE_MEAN_APOG = 12;
  SE_OSCU_APOG = 13;
  SE_INTP_APOG = 21;
  SE_INTP_PERG = 22;

  // Base asteroids
  SE_CHIRON = 15;
  SE_PHOLUS = 16;
  SE_CERES = 17;
  SE_PALLAS = 18;
  SE_JUNO = 19;
  SE_VESTA = 20;

  SE_NPLANETS = 23;
  SE_AST_OFFSET = 10000;
  SE_VARUNA = 30000; // = SE_AST_OFFSET + 20000
  SE_FICT_OFFSET = 40;
  SE_FICT_OFFSET_1 = 39;
  SE_FICT_MAX = 999;
  SE_NFICT_ELEM = 15;
  SE_COMET_OFFSET = 1000;
  SE_NALL_NAT_POINTS = 38; // = SE_NPLANETS + SE_NFICT_ELEM

  // Hamburger or Uranian "planets"
  SE_CUPIDO = 40;
  SE_HADES = 41;
  SE_ZEUS = 42;
  SE_KRONOS = 43;
  SE_APOLLON = 44;
  SE_ADMETOS = 45;
  SE_VULKANUS = 46;
  SE_POSEIDON = 47;

  // Other fictitious bodies
  SE_ISIS = 48;
  SE_NIBIRU = 49;
  SE_HARRINGTON = 50;
  SE_NEPTUNE_LEVERRIER = 51;
  SE_NEPTUNE_ADAMS = 52;
  SE_PLUTO_LOWELL = 53;
  SE_PLUTO_PICKERING = 54;
  SE_VULCAN = 55;
  SE_WHITE_MOON = 56;
  SE_PROSERPINA = 57;
  SE_WALDEMATH = 58;

  SE_FIXSTAR = -10;
  SE_ASC = 0;
  SE_MC = 1;
  SE_ARMC = 2;
  SE_VERTEX = 3;
  SE_EQUASC = 4;
  SE_COASC1 = 5;
  SE_COASC2 = 6;
  SE_POLASC = 7;
  SE_NASCMC = 8;

  // Flag bits for "iflag" parameter of the "swe_calc" functions
  SEFLG_JPLEPH = 1;
  SEFLG_SWIEPH = 2;
  SEFLG_MOSEPH = 4;
  SEFLG_HELCTR = 8;
  SEFLG_TRUEPOS = 16;
  SEFLG_J2000 = 32;
  SEFLG_NONUT = 64;
  SEFLG_SPEED3 = 128;
  SEFLG_SPEED = 256;
  SEFLG_NOGDEFL = 512;
  SEFLG_NOABERR = 1024;
  SEFLG_ASTROMETRIC = 1536; // = SEFLG_NOABERR | SEFLG_NOGDEFL
  SEFLG_EQUATORIAL = 2048; // = 2  *1024
  SEFLG_XYZ = 4096; // = 4 * 1024
  SEFLG_RADIANS = 8192; // = 8 * 1024
  SEFLG_BARYCTR = 16384; // = 16 * 1024
  SEFLG_TOPOCTR = 32768; // = 32 * 1024
  SEFLG_ORBEL_AA = 32768; // = SEFLG_TOPOCTR
  SEFLG_SIDEREAL = 65536; // = 64 * 1024
  SEFLG_ICRS = 131072; // = 128 * 1024
  SEFLG_DPSIDEPS_1980 = 262144; // = 256*1024
  SEFLG_JPLHOR = 262144; // = SEFLG_DPSIDEPS_1980
  SEFLG_JPLHOR_APPROX = 524288; // = 512*1024
  SEFLG_DEFAULTEPH = 2; // = SEFLG_SWIEPH

  // Sidereal modes
  SE_SIDM_FAGAN_BRADLEY = 0;
  SE_SIDM_LAHIRI = 1;
  SE_SIDM_DELUCE = 2;
  SE_SIDM_RAMAN = 3;
  SE_SIDM_USHASHASHI = 4;
  SE_SIDM_KRISHNAMURTI = 5;
  SE_SIDM_DJWHAL_KHUL = 6;
  SE_SIDM_YUKTESHWAR = 7;
  SE_SIDM_JN_BHASIN = 8;
  SE_SIDM_BABYL_KUGLER1 = 9;
  SE_SIDM_BABYL_KUGLER2 = 10;
  SE_SIDM_BABYL_KUGLER3 = 11;
  SE_SIDM_BABYL_HUBER = 12;
  SE_SIDM_BABYL_ETPSC = 13;
  SE_SIDM_ALDEBARAN_15TAU = 14;
  SE_SIDM_HIPPARCHOS = 15;
  SE_SIDM_SASSANIAN = 16;
  SE_SIDM_GALCENT_0SAG = 17;
  SE_SIDM_J2000 = 18;
  SE_SIDM_J1900 = 19;
  SE_SIDM_B1950 = 20;
  SE_SIDM_SURYASIDDHANTA = 21;
  SE_SIDM_SURYASIDDHANTA_MSUN = 22;
  SE_SIDM_ARYABHATA = 23;
  SE_SIDM_ARYABHATA_MSUN = 24;
  SE_SIDM_SS_REVATI = 25;
  SE_SIDM_SS_CITRA = 26;
  SE_SIDM_TRUE_CITRA = 27;
  SE_SIDM_TRUE_REVATI = 28;
  SE_SIDM_TRUE_PUSHYA = 29;
  SE_SIDM_GALCENT_RGILBRAND = 30;
  SE_SIDM_GALEQU_IAU1958 = 31;
  SE_SIDM_GALEQU_TRUE = 32;
  SE_SIDM_GALEQU_MULA = 33;
  SE_SIDM_GALALIGN_MARDYKS = 34;
  SE_SIDM_TRUE_MULA = 35;
  SE_SIDM_GALCENT_MULA_WILHELM = 36;
  SE_SIDM_ARYABHATA_522 = 37;
  SE_SIDM_BABYL_BRITTON = 38;
  SE_SIDM_TRUE_SHEORAN = 39;
  SE_SIDM_GALCENT_COCHRANE = 40;
  SE_SIDM_GALEQU_FIORENZA = 41;
  SE_SIDM_VALENS_MOON = 42;
  SE_SIDM_LAHIRI_1940 = 43;
  SE_SIDM_LAHIRI_VP285 = 44;
  SE_SIDM_KRISHNAMURTI_VP291 = 45;
  SE_SIDM_LAHIRI_ICRC = 46;
  SE_SIDM_USER = 255;
  SE_NSIDM_PREDEF = 47;

  // Used for "swe_nod_aps" function
  SE_NODBIT_MEAN = 1;
  SE_NODBIT_OSCU = 2;
  SE_NODBIT_OSCU_BAR = 4;
  SE_NODBIT_FOPOINT = 256;

  // Used for eclipse computations
  SE_ECL_NUT = -1;
  SE_ECL_CENTRAL = 1;
  SE_ECL_NONCENTRAL = 2;
  SE_ECL_TOTAL = 4;
  SE_ECL_ANNULAR = 8;
  SE_ECL_PARTIAL = 16;
  SE_ECL_ANNULAR_TOTAL = 32;
  SE_ECL_PENUMBRAL = 64;
  SE_ECL_ALLTYPES_SOLAR = 63; // = SE_ECL_CENTRAL | SE_ECL_NONCENTRAL | SE_ECL_TOTAL | SE_ECL_ANNULAR | SE_ECL_PARTIAL | SE_ECL_ANNULAR_TOTAL
  SE_ECL_ALLTYPES_LUNAR = 84; // = SE_ECL_TOTAL | SE_ECL_PARTIAL | SE_ECL_PENUMBRAL
  SE_ECL_VISIBLE = 128;
  SE_ECL_MAX_VISIBLE = 256;
  SE_ECL_1ST_VISIBLE = 512;
  SE_ECL_PARTBEG_VISIBLE = 512;
  SE_ECL_2ND_VISIBLE = 1024;
  SE_ECL_TOTBEG_VISIBLE = 1024;
  SE_ECL_3RD_VISIBLE = 2048;
  SE_ECL_TOTEND_VISIBLE = 2048;
  SE_ECL_4TH_VISIBLE = 4096;
  SE_ECL_PARTEND_VISIBLE = 4096;
  SE_ECL_PENUMBBEG_VISIBLE = 8192;
  SE_ECL_PENUMBEND_VISIBLE = 16384;
  SE_ECL_OCC_BEG_DAYLIGHT = 8192;
  SE_ECL_OCC_END_DAYLIGHT = 16384;
  SE_ECL_ONE_TRY = 32768; // = 32 * 1024

  // Used for "swe_rise_transit"
  SE_CALC_RISE = 1;
  SE_CALC_SET = 2;
  SE_CALC_MTRANSIT = 4;
  SE_CALC_ITRANSIT = 8;

  // Used for "swe_azalt" and "swe_azalt_rev" functions
  SE_ECL2HOR = 0;
  SE_EQU2HOR = 1;
  SE_HOR2ECL = 0;
  SE_HOR2EQU = 1;

  // Used for "swe_refrac" function
  SE_TRUE_TO_APP = 0;
  SE_APP_TO_TRUE = 1;

  // Rounding flags for "swe_split_deg" function
  SE_SPLIT_DEG_ROUND_SEC = 1;
  SE_SPLIT_DEG_ROUND_MIN = 2;
  SE_SPLIT_DEG_ROUND_DEG = 4;
  SE_SPLIT_DEG_ZODIACAL = 8;
  SE_SPLIT_DEG_KEEP_SIGN = 16;
  SE_SPLIT_DEG_KEEP_DEG= 32;
  SE_SPLIT_DEG_NAKSHATRA = 1024;

  // Used for heliacal functions
  SE_HELIACAL_RISING = 1;
  SE_HELIACAL_SETTING = 2;
  SE_MORNING_FIRST = 1; // = SE_HELIACAL_RISING
  SE_EVENING_LAST = 2; // = SE_HELIACAL_SETTING
  SE_EVENING_FIRST = 3;
  SE_MORNING_LAST = 4;
  SE_ACRONYCHAL_RISING = 5;
  SE_ACRONYCHAL_SETTING = 6;
  SE_COSMICAL_SETTING = 6; // = SE_ACRONYCHAL_SETTING

  SE_HELFLAG_LONG_SEARCH = 128;
  SE_HELFLAG_HIGH_PRECISION = 256;
  SE_HELFLAG_OPTICAL_PARAMS = 512;
  SE_HELFLAG_NO_DETAILS = 1024;
  SE_HELFLAG_SEARCH_1_PERIOD = 2048; // = 1 << 11
  SE_HELFLAG_VISLIM_DARK = 4096; // = 1 << 12
  SE_HELFLAG_VISLIM_NOMOON = 8192; // = 1 << 13
  SE_HELFLAG_VISLIM_PHOTOPIC = 16384; // = 1 << 14
  SE_HELFLAG_VISLIM_SCOTOPIC = 32768; // = 1 << 15
  SE_HELFLAG_AV = 65536; // = 1 << 16
  SE_HELFLAG_AVKIND_VR = 65536; // = 1 << 16
  SE_HELFLAG_AVKIND_PTO = 131072; // = 1 << 17
  SE_HELFLAG_AVKIND_MIN7 = 262144; // = 1 << 18
  SE_HELFLAG_AVKIND_MIN9 = 524288; // = 1 << 19
  SE_HELFLAG_AVKIND = 983040; // = SE_HELFLAG_AVKIND_VR | SE_HELFLAG_AVKIND_PTO | SE_HELFLAG_AVKIND_MIN7 | SE_HELFLAG_AVKIND_MIN9
  // #endregion Constants
  
  
  // Guarded accessor for the underlying Emscripten module. Every public
  // method reads the module through this getter, so calling any of them
  // before initSwissEph() throws a clear error instead of a cryptic
  // "Cannot read properties of undefined (reading 'ccall')".
  get SweModule() {
    if (!this.#module) {
      throw new Error('SwissEph not initialized. Call await initSwissEph() first.');
    }
    return this.#module;
  }

  // #region Asset loading (used by initSwissEph)
  static async #fetchOk(url, what) {
    let response;
    try {
      response = await fetch(url, { credentials: 'same-origin' });
    } catch (e) {
      throw new Error(`SwissEph: network error loading ${what} from ${url.href}: ${e.message}`, { cause: e });
    }
    if (!response.ok) {
      throw new Error(`SwissEph: failed to load ${what} from ${url.href} (HTTP ${response.status})`);
    }
    return response;
  }

  static async #compileWasmWeb(url) {
    const response = await SwissEph.#fetchOk(url, 'swisseph.wasm');
    if (typeof WebAssembly.compileStreaming === 'function') {
      try {
        return await WebAssembly.compileStreaming(response.clone());
      } catch {
        // Usually a server sending the wrong MIME type; fall back below.
      }
    }
    return SwissEph.#compile(await response.arrayBuffer(), url);
  }

  static async #compile(bytes, url) {
    try {
      return await WebAssembly.compile(bytes);
    } catch (e) {
      throw new Error(`SwissEph: ${url.href} is not a valid swisseph.wasm: ${e.message}`, { cause: e });
    }
  }

  static async #fetchDataWeb(url) {
    const response = await SwissEph.#fetchOk(url, 'swisseph.data');
    return response.arrayBuffer();
  }

  static async #readFileNode(url, what) {
    // Node-only; the comments stop Webpack/Vite from trying to bundle it.
    const { readFile } = await import(/* webpackIgnore: true */ /* @vite-ignore */ 'node:fs/promises');
    try {
      return await readFile(url);
    } catch (e) {
      throw new Error(`SwissEph: failed to read ${what} from ${url.href}: ${e.message}`, { cause: e });
    }
  }

  static async #compileWasmNode(url) {
    return SwissEph.#compile(await SwissEph.#readFileNode(url, 'swisseph.wasm'), url);
  }

  static async #readDataNode(url) {
    const buf = await SwissEph.#readFileNode(url, 'swisseph.data');
    // The glue requires a real, unshared ArrayBuffer (not a pooled Buffer view).
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  }
  // #endregion Asset loading

  // The most recent error message from the C library, or '' if the last
  // serr-returning call succeeded. Useful when a method returns null / { error }.
  // After a successful calc / calc_ut it holds the C warning, if any (for
  // example the fallback to the Moshier ephemeris).
  getLastError() {
    return this.#lastError;
  }

  // Call a C function and manage every buffer it needs. Each argument is one of:
  //   number                      passed as is
  //   { out: n, init? }           output array of n doubles, zeroed, optionally preset
  //   { in: values, min }         input array of doubles, padded with 0 up to min
  //   { text: string }            in/out char buffer. The C library writes the full
  //                               star name back, so it is always 256 bytes
  //   { serr: true }              error text buffer (256 bytes)
  // Buffers are freed on every path, and results are copied out of the heap after
  // the call because the heap may have moved if memory grew.
  #callC(fnName, args) {
    const m = this.SweModule;
    const pointers = [];
    const alloc = (bytes) => {
      const size = (bytes + 7) & ~7;
      const ptr = m._malloc(size);
      if (!ptr) throw new Error(`${fnName}: out of memory`);
      pointers.push(ptr);
      m.HEAPF64.fill(0, ptr >> 3, (ptr + size) >> 3);
      return ptr;
    };
    try {
      const outs = [];
      let serrPtr = 0;
      const values = args.map((arg) => {
        if (arg === null || typeof arg !== 'object') return arg;
        if ('out' in arg) {
          const ptr = alloc(arg.out * 8);
          if (arg.init) m.HEAPF64.set(arg.init, ptr >> 3);
          outs.push([ptr >> 3, arg.out]);
          return ptr;
        }
        if ('in' in arg) {
          const ptr = alloc(Math.max(arg.in.length, arg.min) * 8);
          m.HEAPF64.set(arg.in, ptr >> 3);
          return ptr;
        }
        if ('text' in arg) {
          const ptr = alloc(256);
          m.stringToUTF8(arg.text || '', ptr, 256);
          return ptr;
        }
        serrPtr = alloc(256);
        return serrPtr;
      });
      const ret = m.ccall(fnName, 'number', values.map(() => 'number'), values);
      const serr = serrPtr ? m.UTF8ToString(serrPtr) : '';
      return { ret, serr, outs: outs.map(([start, n]) => m.HEAPF64.slice(start, start + n)) };
    } finally {
      for (const ptr of pointers) m._free(ptr);
    }
  }

  // #callC for functions that return a status code (< 0 = error) and take serr
  // as their last argument. The error or warning text goes to getLastError().
  #callStatus(fnName, args) {
    const result = this.#callC(fnName, [...args, { serr: true }]);
    this.#lastError = result.ret < 0 ? result.serr || `${fnName} failed` : result.serr;
    return result;
  }

  // As #callStatus, but throws on error.
  #callChecked(fnName, args) {
    const result = this.#callStatus(fnName, args);
    if (result.ret < 0) throw new Error(`Error in ${fnName}: ${this.#lastError}`);
    return result;
  }

  // The C search functions loop until they converge, so NaN, Infinity or absurdly
  // large input makes them run forever. Returns false and sets getLastError() for
  // such input. The date limit is far outside the range of any ephemeris.
  #validInput(fnName, input) {
    // No defaults for jd and angle: an omitted argument must count as NaN.
    const { jd, angle, geopos = [], numbers = [] } = input;
    // slice() reads by index, as the copy into WASM does, so any array-like works.
    const all = [geopos, ...numbers].flatMap((list) => Array.prototype.slice.call(list));
    if ('jd' in input) all.push(jd);
    if ('angle' in input) all.push(angle);
    let problem = '';
    if (!all.every((v) => Number.isFinite(Number(v)))) problem = 'arguments must be finite numbers';
    else if (Math.abs(jd) > 1e7) problem = `Julian Day ${jd} is out of range`;
    else if (Math.abs(angle) > 1e6) problem = `longitude ${angle} is out of range`;
    else if (Math.abs(geopos[0] ?? 0) > 1e6) problem = `geographic longitude ${geopos[0]} is out of range`;
    else if (Math.abs(geopos[1] ?? 0) > 90) problem = `geographic latitude ${geopos[1]} is out of range`;
    if (problem) this.#lastError = `${fnName}: ${problem}`;
    return !problem;
  }

  #requireValid(fnName, input) {
    if (!this.#validInput(fnName, input)) throw new Error(`Error in ${this.#lastError}`);
  }

  // Shared implementation for swe_calc / swe_calc_ut.
  #calcPos(fnName, julianDay, body, flags) {
    const { ret, outs, serr } = this.#callChecked(fnName, [julianDay, body, flags, { out: 6 }]);
    return { xx: outs[0], retflag: ret, warning: serr };
  }

  // Initializes the Swiss Ephemeris WebAssembly module.
  //
  // The wrapper loads swisseph.wasm and swisseph.data itself (in parallel) and
  // hands them to the Emscripten glue, instead of letting the glue fetch them.
  // The glue loads the .data file in an un-awaited async task, so a missing or
  // unreachable file left this promise pending forever; loading it here means
  // any failure rejects with a clear error instead.
  async initSwissEph() {
    // Same test the Emscripten glue uses, so both agree on the environment
    // (an Electron renderer has process.versions.node but must use fetch).
    const isNode = !!globalThis.process?.versions?.node && globalThis.process?.type !== 'renderer';

    // Literal `new URL('...', import.meta.url)` expressions let bundlers
    // (Vite, Webpack 5, Parcel) detect and emit the two asset files.
    const wasmUrl = new URL('../wasm/swisseph.wasm', import.meta.url);
    const dataUrl = new URL('../wasm/swisseph.data', import.meta.url);

    const [wasmModule, data] = await Promise.all([
      isNode ? SwissEph.#compileWasmNode(wasmUrl) : SwissEph.#compileWasmWeb(wasmUrl),
      isNode ? SwissEph.#readDataNode(dataUrl) : SwissEph.#fetchDataWeb(dataUrl),
    ]);

    // The glue never rejects when instantiateWasm fails, so race it against
    // our own failure signal.
    let failInit;
    const failed = new Promise((_, reject) => { failInit = reject; });
    const moduleConfig = {
      locateFile: (path, prefix) => {
        if (path.endsWith('.wasm')) return wasmUrl.href;
        if (path.endsWith('.data')) return dataUrl.href;
        return prefix + path;
      },
      instantiateWasm: (imports, receiveInstance) => {
        WebAssembly.instantiate(wasmModule, imports).then(
          (instance) => receiveInstance(instance),
          (e) => failInit(new Error(`SwissEph: failed to instantiate swisseph.wasm: ${e.message}`, { cause: e })),
        );
        return {};
      },
      getPreloadedPackage: (name, expectedSize) => {
        // Catches truncated files and servers that answer with an HTML page.
        if (data.byteLength !== expectedSize) {
          failInit(new Error(`SwissEph: ${dataUrl.href} is not a valid swisseph.data (${data.byteLength} bytes, expected ${expectedSize})`));
        }
        return data;
      },
    };

    this.#module = await Promise.race([WasmSwissEph(moduleConfig), failed]);
    this.set_ephe_path('sweph');
  }

  set_ephe_path(path) {
    return this.SweModule.ccall('swe_set_ephe_path', 'string', ['string'], [path]);
  }

  // For Sunshine houses ('I') C uses the Sun's declination from the last
  // houses(..., 'I') call, so call that first.
  house_pos(armc, geoLat, eps, hsys, lon, lat) {
    const { ret, serr } = this.#callC('swe_house_pos', [
      armc, geoLat, eps, hsys.charCodeAt(0), { in: [lon, lat], min: 2 }, { serr: true },
    ]);
    this.#lastError = serr;
    return ret;
  }

  julday(year, month, day, hour) {
    return this.SweModule.ccall('swe_julday', 'number', ['number', 'number', 'number', 'number', 'number'], [year, month, day, hour, 1]);
  }
  
  // calendar is 'g' / 'gregorian' / SE_GREG_CAL or 'j' / 'julian' / SE_JUL_CAL, in
  // any case. Throws if the date does not exist.
  date_conversion(year, month, day, hour, calendar) {
    const key = typeof calendar === 'string' ? calendar.toLowerCase() : calendar;
    const isGregorian = ['g', 'gregorian', this.SE_GREG_CAL].includes(key);
    if (!isGregorian && !['j', 'julian', this.SE_JUL_CAL].includes(key)) {
      this.#lastError = "calendar must be 'g' or 'j'";
      throw new Error(`Error in swe_date_conversion: ${this.#lastError}`);
    }
    const { ret, outs } = this.#callC('swe_date_conversion', [
      year, month, day, hour, (isGregorian ? 'g' : 'j').charCodeAt(0), { out: 1 },
    ]);
    if (ret < 0) {
      this.#lastError = `invalid date: year = ${year}, month = ${month}, day = ${day}`;
      throw new Error(`Error in swe_date_conversion: ${this.#lastError}`);
    }
    this.#lastError = '';
    return outs[0][0];
  }

  revjul(julianDay, gregflag) {
    const yearPtr = this.SweModule._malloc(4);
    const monthPtr = this.SweModule._malloc(4);
    const dayPtr = this.SweModule._malloc(4);
    const hourPtr = this.SweModule._malloc(8);
    
    this.SweModule.ccall(
      'swe_revjul',
      'void',
      ['number', 'number', 'pointer', 'pointer', 'pointer', 'pointer'],
      [julianDay, gregflag, yearPtr, monthPtr, dayPtr, hourPtr]
    );

    const year = this.SweModule.HEAP32[yearPtr >> 2];
    const month = this.SweModule.HEAP32[monthPtr >> 2];
    const day = this.SweModule.HEAP32[dayPtr >> 2];
    const hour = this.SweModule.HEAPF64[hourPtr >> 3];
    
    this.SweModule._free(yearPtr);
    this.SweModule._free(monthPtr);
    this.SweModule._free(dayPtr);
    this.SweModule._free(hourPtr);
    
    return { year, month, day, hour };
  }

  calc_ut(julianDay, body, flags) {
    return this.#calcPos('swe_calc_ut', julianDay, body, flags).xx;
  }

  // Like calc_ut(), but also returns the flags the C library actually used and
  // its warning text: { xx, retflag, warning }. When no .se1 file covers the
  // date, C falls back to Moshier if it supports the body and date (retflag then
  // has SEFLG_MOSEPH set instead of SEFLG_SWIEPH); otherwise this throws.
  calc_ut_ex(julianDay, body, flags) {
    return this.#calcPos('swe_calc_ut', julianDay, body, flags);
  }

  deltat(julianDay) {
    return this.SweModule.ccall('swe_deltat', 'number', ['number'], [julianDay]);
  }

  // Throws if the C library cannot compute it.
  time_equ(julianDay) {
    return this.#callChecked('swe_time_equ', [julianDay, { out: 1 }]).outs[0][0];
  }

  sidtime0(julianDay, eps, nut) {
    return this.SweModule.ccall('swe_sidtime0', 'number', ['number', 'number', 'number'], [julianDay, eps, nut]);
  }

  sidtime(julianDay) {
    return this.SweModule.ccall('swe_sidtime', 'number', ['number'], [julianDay]);
  }

  cotrans(xpo, eps) {
    const { outs } = this.#callC('swe_cotrans', [{ in: xpo, min: 3 }, { out: 3 }, eps]);
    return Array.from(outs[0]);
  }

  cotrans_sp(xpo, eps) {
    const { outs } = this.#callC('swe_cotrans_sp', [{ in: xpo, min: 6 }, { out: 6 }, eps]);
    return Array.from(outs[0]);
  }

  get_tid_acc() {
    return this.SweModule.ccall('swe_get_tid_acc', 'number', [], []);
  }

  set_tid_acc(acceleration) {
    this.SweModule.ccall('swe_set_tid_acc', 'void', ['number'], [acceleration]);
  }

  degnorm(x) {
    return this.SweModule.ccall('swe_degnorm', 'number', ['number'], [x]);
  }

  radnorm(angle) {
    return this.SweModule.ccall('swe_radnorm', 'number', ['number'], [angle]);
  }

  rad_midp(x1, x2) {
    return this.SweModule.ccall('swe_rad_midp', 'number', ['number', 'number'], [x1, x2]);
  }

  deg_midp(x1, x2) {
    return this.SweModule.ccall('swe_deg_midp', 'number', ['number', 'number'], [x1, x2]);
  }

  split_deg(ddeg, roundFlag) {
    const degPtr = this.SweModule._malloc(4);
    const minPtr = this.SweModule._malloc(4);
    const secPtr = this.SweModule._malloc(4);
    const dsecfrPtr = this.SweModule._malloc(8);
    const isgnPtr = this.SweModule._malloc(4);
    
    this.SweModule.ccall(
      'swe_split_deg',
      'void',
      ['number', 'number', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer'],
      [ddeg, roundFlag, degPtr, minPtr, secPtr, dsecfrPtr, isgnPtr]
    );
    
    const HEAP32 = new Int32Array(this.SweModule.HEAPF64.buffer);
    const HEAPF64 = new Float64Array(this.SweModule.HEAPF64.buffer);
    
    const result = {
      degree: HEAP32[degPtr >> 2],
      min: HEAP32[minPtr >> 2],
      second: HEAP32[secPtr >> 2],
      fraction: HEAPF64[dsecfrPtr >> 3],
      sign: HEAP32[isgnPtr >> 2],
    };
    
    this.SweModule._free(degPtr);
    this.SweModule._free(minPtr);
    this.SweModule._free(secPtr);
    this.SweModule._free(dsecfrPtr);
    this.SweModule._free(isgnPtr);
    
    return result;
  }

  csnorm(p) {
    return this.SweModule.ccall('swe_csnorm', 'number', ['number'], [p]);
  }

  difcsn(p1, p2) {
    return this.SweModule.ccall('swe_difcsn', 'number', ['number', 'number'], [p1, p2]);
  }

  difdegn(p1, p2) {
    return this.SweModule.ccall('swe_difdegn', 'number', ['number', 'number'], [p1, p2]);
  }

  difcs2n(p1, p2) {
    return this.SweModule.ccall('swe_difcs2n', 'number', ['number', 'number'], [p1, p2]);
  }

  difdeg2n(p1, p2) {
    return this.SweModule.ccall('swe_difdeg2n', 'number', ['number', 'number'], [p1, p2]);
  }

  difrad2n(p1, p2) {
    return this.SweModule.ccall('swe_difrad2n', 'number', ['number', 'number'], [p1, p2]);
  }

  csroundsec(x) {
    return this.SweModule.ccall('swe_csroundsec', 'number', ['number'], [x]);
  }

  d2l(x) {
    return this.SweModule.ccall('swe_d2l', 'number', ['number'], [x]);
  }

  day_of_week(julianDay) {
    return this.SweModule.ccall('swe_day_of_week', 'number', ['number'], [julianDay]);
  }

  cs2timestr(t, sep, suppressZero) {
    const bufPtr = this.SweModule._malloc(256);
    this.SweModule.ccall('swe_cs2timestr', 'void', ['number', 'number', 'number', 'pointer'], [t, sep.charCodeAt(0), suppressZero ? 1 : 0, bufPtr]);
    const result = this.SweModule.UTF8ToString(bufPtr);
    this.SweModule._free(bufPtr);
    return result;
  }

  cs2lonlatstr(t, pChar, mChar) {
    const bufPtr = this.SweModule._malloc(256);
    this.SweModule.ccall('swe_cs2lonlatstr', 'void', ['number', 'number', 'number', 'pointer'], [t, pChar.charCodeAt(0), mChar.charCodeAt(0), bufPtr]);
    const result = this.SweModule.UTF8ToString(bufPtr);
    this.SweModule._free(bufPtr);
    return result;
  }

  cs2degstr(t) {
    const bufPtr = this.SweModule._malloc(256);
    this.SweModule.ccall('swe_cs2degstr', 'void', ['number', 'pointer'], [t, bufPtr]);
    const result = this.SweModule.UTF8ToString(bufPtr);
    this.SweModule._free(bufPtr);
    return result;
  }



  // Throws if the date or time is invalid.
  utc_to_jd(year, month, day, hour, minute, second, gregflag) {
    this.#requireValid('swe_utc_to_jd', { numbers: [[year, month, day, hour, minute, second]] });
    const { outs } = this.#callChecked('swe_utc_to_jd', [
      year, month, day, hour, minute, second, gregflag, { out: 2 },
    ]);
    return { julianDayET: outs[0][0], julianDayUT: outs[0][1] };
  }

  jdet_to_utc(julianDay, gregflag) {
    const yearPtr = this.SweModule._malloc(4);
    const monthPtr = this.SweModule._malloc(4);
    const dayPtr = this.SweModule._malloc(4);
    const hourPtr = this.SweModule._malloc(4);
    const minPtr = this.SweModule._malloc(4);
    const secPtr = this.SweModule._malloc(8);
    
    this.SweModule.ccall(
      'swe_jdet_to_utc',
      'void',
      ['number', 'number', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer'],
      [julianDay, gregflag, yearPtr, monthPtr, dayPtr, hourPtr, minPtr, secPtr]
    );
    
    const HEAP32 = new Int32Array(this.SweModule.HEAPF64.buffer);
    const HEAPF64 = new Float64Array(this.SweModule.HEAPF64.buffer);
    
    const result = {
      year: HEAP32[yearPtr >> 2],
      month: HEAP32[monthPtr >> 2],
      day: HEAP32[dayPtr >> 2],
      hour: HEAP32[hourPtr >> 2],
      minute: HEAP32[minPtr >> 2],
      second: HEAPF64[secPtr >> 3],
    };
    
    this.SweModule._free(yearPtr);
    this.SweModule._free(monthPtr);
    this.SweModule._free(dayPtr);
    this.SweModule._free(hourPtr);
    this.SweModule._free(minPtr);
    this.SweModule._free(secPtr);
    
    return result;
  }

  jdut1_to_utc(julianDay, gregflag) {
    const yearPtr = this.SweModule._malloc(4);
    const monthPtr = this.SweModule._malloc(4);
    const dayPtr = this.SweModule._malloc(4);
    const hourPtr = this.SweModule._malloc(4);
    const minPtr = this.SweModule._malloc(4);
    const secPtr = this.SweModule._malloc(8);
    
    this.SweModule.ccall(
      'swe_jdut1_to_utc',
      'void',
      ['number', 'number', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer'],
      [julianDay, gregflag, yearPtr, monthPtr, dayPtr, hourPtr, minPtr, secPtr]
    );
    
    const HEAP32 = new Int32Array(this.SweModule.HEAPF64.buffer);
    const HEAPF64 = new Float64Array(this.SweModule.HEAPF64.buffer);
    
    const result = {
      year: HEAP32[yearPtr >> 2],
      month: HEAP32[monthPtr >> 2],
      day: HEAP32[dayPtr >> 2],
      hour: HEAP32[hourPtr >> 2],
      minute: HEAP32[minPtr >> 2],
      second: HEAPF64[secPtr >> 3],
    };
    
    this.SweModule._free(yearPtr);
    this.SweModule._free(monthPtr);
    this.SweModule._free(dayPtr);
    this.SweModule._free(hourPtr);
    this.SweModule._free(minPtr);
    this.SweModule._free(secPtr);
    
    return result;
  }

  utc_time_zone(year, month, day, hour, minute, second, timezone) {
    const yearPtr = this.SweModule._malloc(4);
    const monthPtr = this.SweModule._malloc(4);
    const dayPtr = this.SweModule._malloc(4);
    const hourPtr = this.SweModule._malloc(4);
    const minPtr = this.SweModule._malloc(4);
    const secPtr = this.SweModule._malloc(8);
    
    this.SweModule.ccall(
      'swe_utc_time_zone',
      'void',
      ['number', 'number', 'number', 'number', 'number', 'number', 'number', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer', 'pointer'],
      [year, month, day, hour, minute, second, timezone, yearPtr, monthPtr, dayPtr, hourPtr, minPtr, secPtr]
    );
    
    const HEAP32 = new Int32Array(this.SweModule.HEAPF64.buffer);
    const HEAPF64 = new Float64Array(this.SweModule.HEAPF64.buffer);
    
    const result = {
      year: HEAP32[yearPtr >> 2],
      month: HEAP32[monthPtr >> 2],
      day: HEAP32[dayPtr >> 2],
      hour: HEAP32[hourPtr >> 2],
      minute: HEAP32[minPtr >> 2],
      second: HEAPF64[secPtr >> 3],
    };
    
    this.SweModule._free(yearPtr);
    this.SweModule._free(monthPtr);
    this.SweModule._free(dayPtr);
    this.SweModule._free(hourPtr);
    this.SweModule._free(minPtr);
    this.SweModule._free(secPtr);
    
    return result;
  }

  version() {
    const bufPtr = this.SweModule._malloc(256);
    this.SweModule.ccall('swe_version', 'void', ['pointer'], [bufPtr]);
    const version = this.SweModule.UTF8ToString(bufPtr);
    this.SweModule._free(bufPtr);
    return version;
  }

  calc(julianDay, body, flags) {
    const { xx } = this.#calcPos('swe_calc', julianDay, body, flags);
    return {
      longitude: xx[0],
      latitude: xx[1],
      distance: xx[2],
      longitudeSpeed: xx[3],
      latitudeSpeed: xx[4],
      distanceSpeed: xx[5],
    };
  }

  // Like calc_ut_ex(), for Ephemeris Time (TT).
  calc_ex(julianDay, body, flags) {
    return this.#calcPos('swe_calc', julianDay, body, flags);
  }

  // Shared implementation for swe_fixstar / swe_fixstar_ut / swe_fixstar2 /
  // swe_fixstar2_ut. The star buffer is IN/OUT (the C library writes the full
  // catalog name back) so it must be SE_MAX_STNAME (256) bytes.
  #fixstarPos(fnName, star, julianDay, flags) {
    const { ret, outs } = this.#callStatus(fnName, [{ text: star }, julianDay, flags, { out: 6 }]);
    return ret < 0 ? null : outs[0];
  }

  // Shared implementation for swe_fixstar_mag / swe_fixstar2_mag.
  #fixstarMag(fnName, star) {
    const { ret, outs } = this.#callStatus(fnName, [{ text: star }, { out: 1 }]);
    return ret < 0 ? null : outs[0][0];
  }

  fixstar(star, julianDay, flags) {
    return this.#fixstarPos('swe_fixstar', star, julianDay, flags);
  }

  fixstar_ut(star, julianDay, flags) {
    return this.#fixstarPos('swe_fixstar_ut', star, julianDay, flags);
  }

  fixstar_mag(star) {
    return this.#fixstarMag('swe_fixstar_mag', star);
  }

  fixstar2(star, julianDay, flags) {
    return this.#fixstarPos('swe_fixstar2', star, julianDay, flags);
  }

  fixstar2_ut(star, julianDay, flags) {
    return this.#fixstarPos('swe_fixstar2_ut', star, julianDay, flags);
  }

  fixstar2_mag(star) {
    return this.#fixstarMag('swe_fixstar2_mag', star);
  }

  // Safe to call before initSwissEph() or after it failed, e.g. in `finally`.
  close() {
    if (!this.#module) return;
    this.SweModule.ccall('swe_close', 'void', [], []);
  }

  set_jpl_file(filename) {
    return this.SweModule.ccall('swe_set_jpl_file', 'string', ['string'], [filename]);
  }

  get_planet_name(planetId) {
    const bufPtr = this.SweModule._malloc(256);
    this.SweModule.ccall('swe_get_planet_name', 'void', ['number', 'pointer'], [planetId, bufPtr]);
    const name = this.SweModule.UTF8ToString(bufPtr);
    this.SweModule._free(bufPtr);
    return name;
  }

  set_topo(longitude, latitude, altitude) {
    this.SweModule.ccall(
      'swe_set_topo',
      'void',
      ['number', 'number', 'number'],
      [longitude, latitude, altitude]
    );
  }

  set_sid_mode(sidMode, t0, ayanT0) {
    this.SweModule.ccall(
      'swe_set_sid_mode',
      'void',
      ['number', 'number', 'number'],
      [sidMode, t0, ayanT0]
    );
  }

  get_ayanamsa(julianDay) {
    return this.SweModule.ccall(
      'swe_get_ayanamsa',
      'number',
      ['number'],
      [julianDay]
    );
  }

  get_ayanamsa_ut(julianDay) {
    return this.SweModule.ccall(
      'swe_get_ayanamsa_ut',
      'number',
      ['number'],
      [julianDay]
    );
  }

  get_ayanamsa_ex(julianDay, ephemerisFlag) {
    const { ret, outs } = this.#callStatus('swe_get_ayanamsa_ex', [julianDay, ephemerisFlag, { out: 1 }]);
    return ret < 0 ? null : outs[0][0];
  }

  get_ayanamsa_ex_ut(julianDay, ephemerisFlag) {
    const { ret, outs } = this.#callStatus('swe_get_ayanamsa_ex_ut', [julianDay, ephemerisFlag, { out: 1 }]);
    return ret < 0 ? null : outs[0][0];
  }

  get_ayanamsa_name(siderealMode) {
    return this.SweModule.ccall(
      'swe_get_ayanamsa_name',
      'string',
      ['number'],
      [siderealMode]
    );
  }

  // Shared implementation for swe_nod_aps / swe_nod_aps_ut. The C function
  // writes four output arrays of 6 doubles each: ascending node, descending
  // node, perihelion, aphelion (plus a serr buffer).
  #nodAps(fnName, julianDay, planet, flags, method) {
    const { ret, outs } = this.#callStatus(fnName, [
      julianDay, planet, flags, method, { out: 6 }, { out: 6 }, { out: 6 }, { out: 6 },
    ]);
    if (ret < 0) return { error: ret };
    const [ascending, descending, perihelion, aphelion] = outs.map((x) => Array.from(x));
    return {
      ascending,
      descending,
      perihelion,
      aphelion,
      asc_node: ascending[0],
      desc_node: descending[0],
      peri_lon: perihelion[0],
      aphe_lon: aphelion[0],
    };
  }

  nod_aps(julianDay, planet, flags, method) {
    return this.#nodAps('swe_nod_aps', julianDay, planet, flags, method);
  }

  nod_aps_ut(julianDay, planet, flags, method) {
    return this.#nodAps('swe_nod_aps_ut', julianDay, planet, flags, method);
  }

  get_orbital_elements(julianDay, planet, flags) {
    const { ret, outs } = this.#callStatus('swe_get_orbital_elements', [julianDay, planet, flags, { out: 50 }]);
    return ret < 0 ? null : outs[0];
  }

  orbit_max_min_true_distance(julianDay, planet, flags) {
    const { ret, outs } = this.#callStatus('swe_orbit_max_min_true_distance', [
      julianDay, planet, flags, { out: 1 }, { out: 1 }, { out: 1 },
    ]);
    if (ret < 0) return null;
    return { maxDistance: outs[0][0], minDistance: outs[1][0], trueDistance: outs[2][0] };
  }

  heliacal_ut(julianDayStart, geoPos, atmosData, observerData, objectName, eventType, flags) {
    if (!this.#validInput('swe_heliacal_ut', { jd: julianDayStart, geopos: geoPos, numbers: [atmosData, observerData] })) return null;
    const { ret, outs } = this.#callStatus('swe_heliacal_ut', [
      julianDayStart, { in: geoPos, min: 3 }, { in: atmosData, min: 4 }, { in: observerData, min: 6 },
      { text: objectName }, eventType, flags, { out: 50 },
    ]);
    return ret < 0 ? null : outs[0];
  }

  heliacal_pheno_ut(julianDay, geoPos, atmosData, observerData, objectName, eventType, heliacalFlag) {
    if (!this.#validInput('swe_heliacal_pheno_ut', { jd: julianDay, geopos: geoPos, numbers: [atmosData, observerData] })) return null;
    const { ret, outs } = this.#callStatus('swe_heliacal_pheno_ut', [
      julianDay, { in: geoPos, min: 3 }, { in: atmosData, min: 4 }, { in: observerData, min: 6 },
      { text: objectName }, eventType, heliacalFlag, { out: 50 },
    ]);
    return ret < 0 ? null : outs[0];
  }

  vis_limit_mag(julianDay, geoPos, atmosData, observerData, objectName, heliacalFlag) {
    if (!this.#validInput('swe_vis_limit_mag', { jd: julianDay, geopos: geoPos, numbers: [atmosData, observerData] })) return null;
    const { ret, outs } = this.#callStatus('swe_vis_limit_mag', [
      julianDay, { in: geoPos, min: 3 }, { in: atmosData, min: 4 }, { in: observerData, min: 6 },
      { text: objectName }, heliacalFlag, { out: 10 },
    ]);
    return ret < 0 ? null : outs[0];
  }

  // Shared implementation for the house functions. House system 'G' (Gauquelin)
  // has 36 sectors, so its cusps array has 37 elements instead of 13. Where a
  // system is undefined (e.g. Placidus within the polar circles) C returns the
  // 12 Porphyry cusps instead; getLastError() then says so.
  #houses(fnName, args, houseSystem, sunDeclination = 0) {
    const ascmcInit = [0, 0, 0, 0, 0, 0, 0, 0, 0, sunDeclination];
    const isEx2 = fnName.endsWith('_ex2');
    const { ret, serr, outs: [cusps, ascmc] } = this.#callC(fnName, [
      ...args, houseSystem.charCodeAt(0), { out: 37 }, { out: 10, init: ascmcInit },
      ...(isEx2 ? [0, 0, { serr: true }] : []), // cusp and ascmc speeds are not requested
    ]);
    const system = houseSystem.charAt(0);
    this.#lastError = ret < 0
      ? serr || `${fnName}: house system ${system} is not defined here, Porphyry cusps returned`
      : serr;
    const hasSectors = system.toUpperCase() === 'G' && ret >= 0;
    return { cusps: hasSectors ? cusps : cusps.slice(0, 13), ascmc };
  }

  // The Sunshine system ('I' / 'i') needs the Sun's declination, which the
  // ARMC-based functions cannot work out because they get no date.
  #sunshineDeclination(fnName, houseSystem, sunDeclination) {
    if (houseSystem.charAt(0).toUpperCase() !== 'I') return 0;
    if (!(Math.abs(sunDeclination) <= 24)) {
      this.#lastError = `${fnName}: house system I (Sunshine) needs the Sun's declination (-24 to 24) as the last argument`;
      throw new Error(`Error in ${this.#lastError}`);
    }
    return sunDeclination;
  }

  houses(julianDay, geoLat, geoLon, houseSystem) {
    return this.#houses('swe_houses', [julianDay, geoLat, geoLon], houseSystem);
  }

  houses_ex(julianDay, iflag, geoLat, geoLon, houseSystem) {
    return this.#houses('swe_houses_ex', [julianDay, iflag, geoLat, geoLon], houseSystem);
  }

  houses_ex2(julianDay, iflag, geoLat, geoLon, houseSystem) {
    return this.#houses('swe_houses_ex2', [julianDay, iflag, geoLat, geoLon], houseSystem);
  }

  houses_armc(armc, geoLat, eps, houseSystem, sunDeclination) {
    return this.#houses('swe_houses_armc', [armc, geoLat, eps], houseSystem, this.#sunshineDeclination('swe_houses_armc', houseSystem, sunDeclination));
  }

  houses_armc_ex2(armc, geoLat, eps, houseSystem, sunDeclination) {
    return this.#houses('swe_houses_armc_ex2', [armc, geoLat, eps], houseSystem, this.#sunshineDeclination('swe_houses_armc_ex2', houseSystem, sunDeclination));
  }

  // swe_sol_eclipse_where(tjd, ifl, double *geopos[out], double *attr[out], serr)
  // geopos = [lon, lat] of greatest eclipse; attr = 20 eclipse attributes.
  sol_eclipse_where(julianDay, flags) {
    if (!this.#validInput('swe_sol_eclipse_where', { jd: julianDay })) return null;
    const { ret, outs } = this.#callStatus('swe_sol_eclipse_where', [julianDay, flags, { out: 10 }, { out: 20 }]);
    return ret < 0 ? null : { retFlag: ret, geopos: outs[0], attr: outs[1] };
  }

  // The C search never ends for the Moon itself or the Earth.
  #canBeOcculted(fnName, planet, starName) {
    if (starName || (planet !== this.SE_MOON && planet !== this.SE_EARTH)) return true;
    this.#lastError = `${fnName}: the Moon cannot occult body ${planet}`;
    return false;
  }

  // swe_lun_occult_where(tjd, ipl, starname, ifl, double *geopos[out], double *attr[out], serr)
  lun_occult_where(julianDay, planet, starName, flags) {
    if (!this.#validInput('swe_lun_occult_where', { jd: julianDay })) return null;
    const { ret, outs } = this.#callStatus('swe_lun_occult_where', [julianDay, planet, { text: starName }, flags, { out: 10 }, { out: 20 }]);
    return ret < 0 ? null : { retFlag: ret, geopos: outs[0], attr: outs[1] };
  }

  // swe_sol_eclipse_how(tjd, ifl, double *geopos[in], double *attr[out], serr)
  // geopos = [lon, lat, alt] of the observer.
  sol_eclipse_how(julianDay, flags, geopos) {
    if (!this.#validInput('swe_sol_eclipse_how', { jd: julianDay, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_sol_eclipse_how', [julianDay, flags, { in: geopos, min: 3 }, { out: 20 }]);
    return ret < 0 ? null : { retFlag: ret, attr: outs[0] };
  }

  // swe_sol_eclipse_when_loc(tjd_start, ifl, geopos[in], tret[out], attr[out], backward, serr)
  sol_eclipse_when_loc(julianDayStart, flags, geopos, backward) {
    if (!this.#validInput('swe_sol_eclipse_when_loc', { jd: julianDayStart, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_sol_eclipse_when_loc', [julianDayStart, flags, { in: geopos, min: 3 }, { out: 10 }, { out: 20 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0], attr: outs[1] };
  }

  // swe_lun_occult_when_loc(tjd_start, ipl, starname, ifl, geopos[in], tret[out], attr[out], backward, serr)
  lun_occult_when_loc(julianDayStart, planet, starName, flags, geopos, backward) {
    if (!this.#validInput('swe_lun_occult_when_loc', { jd: julianDayStart, geopos })) return null;
    if (!this.#canBeOcculted('swe_lun_occult_when_loc', planet, starName)) return null;
    const { ret, outs } = this.#callStatus('swe_lun_occult_when_loc', [julianDayStart, planet, { text: starName }, flags, { in: geopos, min: 3 }, { out: 10 }, { out: 20 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0], attr: outs[1] };
  }

  // swe_sol_eclipse_when_glob(tjd_start, ifl, ifltype, tret[out], backward, serr)
  sol_eclipse_when_glob(julianDayStart, flags, eclipseType, backward) {
    if (!this.#validInput('swe_sol_eclipse_when_glob', { jd: julianDayStart })) return null;
    const { ret, outs } = this.#callStatus('swe_sol_eclipse_when_glob', [julianDayStart, flags, eclipseType, { out: 10 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0] };
  }

  // swe_lun_occult_when_glob(tjd_start, ipl, starname, ifl, ifltype, tret[out], backward, serr)
  lun_occult_when_glob(julianDayStart, planet, starName, flags, eclipseType, backward) {
    if (!this.#validInput('swe_lun_occult_when_glob', { jd: julianDayStart })) return null;
    if (!this.#canBeOcculted('swe_lun_occult_when_glob', planet, starName)) return null;
    const { ret, outs } = this.#callStatus('swe_lun_occult_when_glob', [julianDayStart, planet, { text: starName }, flags, eclipseType, { out: 10 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0] };
  }

  // swe_lun_eclipse_how(tjd_ut, ifl, double *geopos[in], double *attr[out], serr)
  lun_eclipse_how(julianDay, flags, geopos) {
    if (!this.#validInput('swe_lun_eclipse_how', { jd: julianDay, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_lun_eclipse_how', [julianDay, flags, { in: geopos, min: 3 }, { out: 20 }]);
    return ret < 0 ? null : { retFlag: ret, attr: outs[0] };
  }

  // swe_lun_eclipse_when(tjd_start, ifl, ifltype, tret[out], backward, serr)
  lun_eclipse_when(julianDayStart, flags, eclipseType, backward) {
    if (!this.#validInput('swe_lun_eclipse_when', { jd: julianDayStart })) return null;
    const { ret, outs } = this.#callStatus('swe_lun_eclipse_when', [julianDayStart, flags, eclipseType, { out: 10 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0] };
  }

  // swe_lun_eclipse_when_loc(tjd_start, ifl, geopos[in], tret[out], attr[out], backward, serr)
  lun_eclipse_when_loc(julianDayStart, flags, geopos, backward) {
    if (!this.#validInput('swe_lun_eclipse_when_loc', { jd: julianDayStart, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_lun_eclipse_when_loc', [julianDayStart, flags, { in: geopos, min: 3 }, { out: 10 }, { out: 20 }, backward]);
    return ret < 0 ? null : { retFlag: ret, tret: outs[0], attr: outs[1] };
  }

  pheno(julianDay, planet, flags) {
    // C clears 20 doubles, although only the first 6 are used.
    const { ret, outs } = this.#callStatus('swe_pheno', [julianDay, planet, flags, { out: 20 }]);
    return ret < 0 ? null : outs[0].slice(0, 8);
  }

  pheno_ut(julianDay, planet, flags) {
    // C clears 20 doubles, although only the first 6 are used.
    const { ret, outs } = this.#callStatus('swe_pheno_ut', [julianDay, planet, flags, { out: 20 }]);
    return ret < 0 ? null : outs[0].slice(0, 8);
  }

  // swe_refrac(double inalt, double atpress, double attemp, int32 calc_flag)
  // returns the (apparent or true) altitude in degrees.
  refrac(inalt, atpress, attemp, calcFlag) {
    return this.SweModule.ccall(
      'swe_refrac',
      'number',
      ['number', 'number', 'number', 'number'],
      [inalt, atpress, attemp, calcFlag]
    );
  }

  // swe_refrac_extended(double inalt, double geoalt, double atpress,
  //   double attemp, double lapse_rate, int32 calc_flag, double *dret)
  // returns the converted altitude; dret = [true alt, apparent alt,
  // refraction, dip of horizon].
  refrac_extended(inalt, geoalt, atpress, attemp, lapseRate, calcFlag) {
    const { ret, outs: [dret] } = this.#callC('swe_refrac_extended', [
      inalt, geoalt, atpress, attemp, lapseRate, calcFlag, { out: 4 },
    ]);
    return {
      converted: ret,
      trueAltitude: dret[0],
      apparentAltitude: dret[1],
      refraction: dret[2],
      dip: dret[3],
    };
  }

  set_lapse_rate(lapseRate) {
    this.SweModule.ccall(
      'swe_set_lapse_rate',
      'void',
      ['number'],
      [lapseRate]
    );
  }

  azalt(tjd_ut, calc_flag, geopos, atpress, attemp, xin) {
    const { outs: [xaz] } = this.#callC('swe_azalt', [
      tjd_ut, calc_flag, { in: geopos, min: 3 }, atpress, attemp, { in: xin, min: 3 }, { out: 3 },
    ]);
    return { azimuth: xaz[0], trueAltitude: xaz[1], apparentAltitude: xaz[2] };
  }

  // C only computes the direction, so distance is always 1 (unit sphere).
  azalt_rev(tjd_ut, calc_flag, geopos, xin) {
    const { outs: [xout] } = this.#callC('swe_azalt_rev', [
      tjd_ut, calc_flag, { in: geopos, min: 3 }, { in: xin, min: 3 }, { out: 3 },
    ]);
    return { ra: xout[0], dec: xout[1], distance: 1 };
  }

  // swe_rise_trans(tjd_ut, ipl, starname, epheflag, rsmi, geopos[3], atpress,
  //   attemp, double *tret[out], serr). rsmi selects rise/set/transit
  // (SE_CALC_RISE, SE_CALC_SET, SE_CALC_MTRANSIT, SE_CALC_ITRANSIT).
  // geopos = [lon, lat, alt]. Returns tret (event time in tret[0]), or null on
  // error or if the body does not rise or set (getLastError() tells which).
  rise_trans(julianDay, planet, starName, epheFlag, rsmi, geopos, atpress, attemp) {
    if (!this.#validInput('swe_rise_trans', { jd: julianDay, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_rise_trans', [
      julianDay, planet, { text: starName }, epheFlag, rsmi, { in: geopos, min: 3 }, atpress, attemp, { out: 10 },
    ]);
    return ret < 0 ? null : outs[0];
  }

  // As rise_trans, but with an explicit horizon height (horhgt, in degrees).
  rise_trans_true_hor(julianDay, planet, starName, epheFlag, rsmi, geopos, atpress, attemp, horhgt) {
    if (!this.#validInput('swe_rise_trans_true_hor', { jd: julianDay, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_rise_trans_true_hor', [
      julianDay, planet, { text: starName }, epheFlag, rsmi, { in: geopos, min: 3 }, atpress, attemp, horhgt, { out: 10 },
    ]);
    return ret < 0 ? null : outs[0];
  }

  // Delta T with an explicit ephemeris flag (recommended over deltat()).
  deltat_ex(julianDay, ephemerisFlag) {
    const { ret, serr } = this.#callC('swe_deltat_ex', [julianDay, ephemerisFlag, { serr: true }]);
    this.#lastError = serr;
    return ret;
  }

  // Name of a house system given its single-letter code (e.g. 'P').
  house_name(houseSystem) {
    return this.SweModule.ccall(
      'swe_house_name',
      'string',
      ['number'],
      [houseSystem.charCodeAt(0)]
    );
  }

  // Shared implementation for the single-longitude crossing functions
  // (swe_solcross / swe_solcross_ut / swe_mooncross / swe_mooncross_ut).
  // Throws if the C library cannot compute the crossing.
  #cross(fnName, x2cross, julianDay, flags) {
    this.#requireValid(fnName, { jd: julianDay, angle: x2cross });
    const { ret, serr } = this.#callC(fnName, [x2cross, julianDay, flags, { serr: true }]);
    return this.#checkCrossing(fnName, ret, julianDay, serr);
  }

  // The crossing functions signal an error by returning the start date - 1.
  #checkCrossing(fnName, jd, julianDayStart, serr) {
    if (!(jd >= julianDayStart - 0.5)) {
      this.#lastError = serr || 'no crossing found';
      throw new Error(`Error in ${fnName}: ${this.#lastError}`);
    }
    this.#lastError = serr;
    return jd;
  }

  // Seen from the Sun, the Sun has no longitude and the C search never ends.
  #solcross(fnName, x2cross, julianDay, flags) {
    if (flags & this.SEFLG_HELCTR) {
      this.#lastError = `${fnName}: SEFLG_HELCTR is not supported`;
      throw new Error(`Error in ${this.#lastError}`);
    }
    return this.#cross(fnName, x2cross, julianDay, flags);
  }

  // Julian day (ET) when the Sun next crosses ecliptic longitude x2cross.
  solcross(x2cross, julianDayET, flags) {
    return this.#solcross('swe_solcross', x2cross, julianDayET, flags);
  }

  // Julian day (UT) when the Sun next crosses ecliptic longitude x2cross.
  solcross_ut(x2cross, julianDayUT, flags) {
    return this.#solcross('swe_solcross_ut', x2cross, julianDayUT, flags);
  }

  // Julian day (ET) when the Moon next crosses ecliptic longitude x2cross.
  mooncross(x2cross, julianDayET, flags) {
    return this.#cross('swe_mooncross', x2cross, julianDayET, flags);
  }

  // Julian day (UT) when the Moon next crosses ecliptic longitude x2cross.
  mooncross_ut(x2cross, julianDayUT, flags) {
    return this.#cross('swe_mooncross_ut', x2cross, julianDayUT, flags);
  }

  // Shared implementation for the Moon node-crossing functions.
  #mooncrossNode(fnName, julianDay, flags) {
    this.#requireValid(fnName, { jd: julianDay });
    const { ret, serr, outs } = this.#callC(fnName, [julianDay, flags, { out: 1 }, { out: 1 }, { serr: true }]);
    const jd = this.#checkCrossing(fnName, ret, julianDay, serr);
    return { jd, lon: outs[0][0], lat: outs[1][0] };
  }

  // Julian day (ET) when the Moon next crosses its node, with node position.
  mooncross_node(julianDayET, flags) {
    return this.#mooncrossNode('swe_mooncross_node', julianDayET, flags);
  }

  // Julian day (UT) when the Moon next crosses its node, with node position.
  mooncross_node_ut(julianDayUT, flags) {
    return this.#mooncrossNode('swe_mooncross_node_ut', julianDayUT, flags);
  }

  // Shared implementation for the heliocentric crossing functions.
  #helioCross(fnName, planet, x2cross, julianDay, flags, direction) {
    if (!this.#validInput(fnName, { jd: julianDay, angle: x2cross })) return null;
    if (planet < 0) { // C never finds a crossing for SE_ECL_NUT (-1)
      this.#lastError = `${fnName}: not possible for body ${planet}`;
      return null;
    }
    const { ret, outs } = this.#callStatus(fnName, [planet, x2cross, julianDay, flags, direction, { out: 1 }]);
    return ret < 0 ? null : outs[0][0];
  }

  // Julian day (ET) when a planet crosses longitude x2cross heliocentrically.
  helio_cross(planet, x2cross, julianDayET, flags, direction) {
    return this.#helioCross('swe_helio_cross', planet, x2cross, julianDayET, flags, direction);
  }

  // Julian day (UT) when a planet crosses longitude x2cross heliocentrically.
  helio_cross_ut(planet, x2cross, julianDayUT, flags, direction) {
    return this.#helioCross('swe_helio_cross_ut', planet, x2cross, julianDayUT, flags, direction);
  }

  // Gauquelin sector position of a planet or star. Returns null on error.
  gauquelin_sector(t_ut, planet, starname, flags, method, geopos, atpress, attemp) {
    if (!this.#validInput('swe_gauquelin_sector', { jd: t_ut, geopos })) return null;
    const { ret, outs } = this.#callStatus('swe_gauquelin_sector', [
      t_ut, planet, { text: starname }, flags, method, { in: geopos, min: 3 }, atpress, attemp, { out: 1 },
    ]);
    return ret < 0 ? null : outs[0][0];
  }

  // Planetocentric position: planet as seen from body `center`. Returns 6
  // values (like calc) or null on error.
  calc_pctr(julianDay, planet, center, flags) {
    const { ret, outs } = this.#callStatus('swe_calc_pctr', [julianDay, planet, center, flags, { out: 6 }]);
    return ret < 0 ? null : outs[0];
  }

  // Local apparent time -> local mean time. Returns the resulting Julian Day;
  // throws if the C library cannot compute it.
  lat_to_lmt(julianDayLat, geoLon) {
    return this.#callChecked('swe_lat_to_lmt', [julianDayLat, geoLon, { out: 1 }]).outs[0][0];
  }

  // Local mean time -> local apparent time. Returns the resulting Julian Day;
  // throws if the C library cannot compute it.
  lmt_to_lat(julianDayLmt, geoLon) {
    return this.#callChecked('swe_lmt_to_lat', [julianDayLmt, geoLon, { out: 1 }]).outs[0][0];
  }

  // Path of the loaded Swiss Ephemeris shared library / module.
  // Always '' in WebAssembly, so C is not called: its version writes a byte
  // before the buffer when it finds no path.
  get_library_path() {
    return '';
  }

  // Metadata of a currently open ephemeris file (0 = planet, 1 = moon, etc.).
  get_current_file_data(fileIndex) {
    if (!(fileIndex >= 0 && fileIndex <= 4)) return { path: '', start: 0, end: 0, denum: 0 };
    const startPtr = this.SweModule._malloc(8);
    const endPtr = this.SweModule._malloc(8);
    const denumPtr = this.SweModule._malloc(4);
    try {
      const path = this.SweModule.ccall(
        'swe_get_current_file_data',
        'string',
        ['number', 'pointer', 'pointer', 'pointer'],
        [fileIndex, startPtr, endPtr, denumPtr]
      );
      const { HEAPF64, HEAP32 } = this.SweModule;
      // C writes nothing when no file is open in this slot.
      const result = {
        path,
        start: path ? HEAPF64[startPtr >> 3] : 0,
        end: path ? HEAPF64[endPtr >> 3] : 0,
        denum: path ? HEAP32[denumPtr >> 2] : 0,
      };
      return result;
    } finally {
      this.SweModule._free(startPtr);
      this.SweModule._free(endPtr);
      this.SweModule._free(denumPtr);
    }
  }

  // Set a user-defined Delta T (in days). Pass SE_TIDAL_DEFAULT-style values.
  set_delta_t_userdef(dt) {
    this.SweModule.ccall('swe_set_delta_t_userdef', 'void', ['number'], [dt]);
  }

  // Enable/disable interpolation of nutation between tabulated values.
  set_interpolate_nut(doInterpolate) {
    this.SweModule.ccall('swe_set_interpolate_nut', 'void', ['number'], [doInterpolate ? 1 : 0]);
  }

  // Query the astronomical models (precession, nutation, ...) in use.
  // `models` can be passed back to set_astro_models().
  get_astro_models(flags) {
    const samodPtr = this.SweModule._malloc(256);
    const sdetPtr = this.SweModule._malloc(8192); // the report is longer than 256 bytes
    try {
      // Any text that is neither empty, a version nor a model list leaves the
      // current models untouched; an empty string would reset them.
      this.SweModule.stringToUTF8('-', samodPtr, 256);
      this.SweModule.ccall(
        'swe_get_astro_models',
        'void',
        ['pointer', 'pointer', 'number'],
        [samodPtr, sdetPtr, flags]
      );
      const details = this.SweModule.UTF8ToString(sdetPtr);
      return { models: /-amod([\d,]+)/.exec(details)?.[1] ?? '', details };
    } finally {
      this.SweModule._free(samodPtr);
      this.SweModule._free(sdetPtr);
    }
  }

  // Select astronomical models (precession, nutation, ...).
  set_astro_models(models, flags) {
    this.SweModule.ccall('swe_set_astro_models', 'void', ['string', 'number'], [models, flags]);
  }

}

export default SwissEph;