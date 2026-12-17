/**
 * Swiss Ephemeris WebAssembly TypeScript Definitions
 * High-precision astronomical calculations for JavaScript
 */

declare module 'swisseph-wasm' {
  /**
   * Main Swiss Ephemeris class
   */
  /** The parts of the Emscripten module this library is built with. */
export interface SwissEphModule {
    ccall(name: string, returnType: string | null, argTypes: string[], args: unknown[]): unknown;
    cwrap(name: string, returnType: string | null, argTypes: string[]): (...args: unknown[]) => unknown;
    _malloc(bytes: number): number;
    _free(pointer: number): void;
    stringToUTF8(text: string, pointer: number, maxBytes: number): void;
    UTF8ToString(pointer: number): string;
    readonly HEAPF64: Float64Array;
    readonly HEAP32: Int32Array;
    /** Emscripten's virtual file system. */
    readonly FS: { writeFile(path: string, data: string | ArrayBufferView): void; [member: string]: unknown };
}

export default class SwissEph {
    // Constants - Planets
    readonly SE_SUN: 0;
    readonly SE_MOON: 1;
    readonly SE_MERCURY: 2;
    readonly SE_VENUS: 3;
    readonly SE_MARS: 4;
    readonly SE_JUPITER: 5;
    readonly SE_SATURN: 6;
    readonly SE_URANUS: 7;
    readonly SE_NEPTUNE: 8;
    readonly SE_PLUTO: 9;
    readonly SE_EARTH: 14;

    // Constants - Lunar Nodes
    readonly SE_MEAN_NODE: 10;
    readonly SE_TRUE_NODE: 11;
    readonly SE_MEAN_APOG: 12;
    readonly SE_OSCU_APOG: 13;

    // Constants - Asteroids
    readonly SE_CHIRON: 15;
    readonly SE_PHOLUS: 16;
    readonly SE_CERES: 17;
    readonly SE_PALLAS: 18;
    readonly SE_JUNO: 19;
    readonly SE_VESTA: 20;

    // Constants - Calculation Flags
    readonly SEFLG_JPLEPH: 1;
    readonly SEFLG_SWIEPH: 2;
    readonly SEFLG_MOSEPH: 4;
    readonly SEFLG_HELCTR: 8;
    readonly SEFLG_TRUEPOS: 16;
    readonly SEFLG_J2000: 32;
    readonly SEFLG_NONUT: 64;
    readonly SEFLG_SPEED: 256;
    readonly SEFLG_NOGDEFL: 512;
    readonly SEFLG_NOABERR: 1024;
    readonly SEFLG_EQUATORIAL: 2048;
    readonly SEFLG_XYZ: 4096;
    readonly SEFLG_RADIANS: 8192;
    readonly SEFLG_BARYCTR: 16384;
    readonly SEFLG_TOPOCTR: 32768;
    readonly SEFLG_SIDEREAL: 65536;

    // Constants - Sidereal Modes
    readonly SE_SIDM_FAGAN_BRADLEY: 0;
    readonly SE_SIDM_LAHIRI: 1;
    readonly SE_SIDM_DELUCE: 2;
    readonly SE_SIDM_RAMAN: 3;
    readonly SE_SIDM_KRISHNAMURTI: 5;

    // Constants - Calendar Types
    readonly SE_JUL_CAL: 0;
    readonly SE_GREG_CAL: 1;

    // Constants - Degree Splitting
    readonly SE_SPLIT_DEG_ROUND_SEC: 1;
    readonly SE_SPLIT_DEG_ROUND_MIN: 2;
    readonly SE_SPLIT_DEG_ROUND_DEG: 4;
    readonly SE_SPLIT_DEG_ZODIACAL: 8;

    // Constants - all others
    readonly SE_CALC_RISE: 1;
    readonly SE_CALC_SET: 2;
    readonly SE_CALC_MTRANSIT: 4;
    readonly SE_CALC_ITRANSIT: 8;
    readonly SE_TRUE_TO_APP: 0;
    readonly SE_APP_TO_TRUE: 1;
    readonly ephemeris: {
        readonly swisseph: 2;
        readonly moshier: 4;
        readonly de200: string;
        readonly de405: string;
        readonly de406: string;
        readonly de406e: string;
        readonly de414: string;
        readonly de421: string;
        readonly de422: string;
        readonly de430: string;
        readonly de431: string;
    };

    /** The underlying Emscripten module. Throws before initSwissEph(). */
    readonly SweModule: SwissEphModule;

    readonly SE_AUNIT_TO_KM: number;
    readonly SE_AUNIT_TO_LIGHTYEAR: number;
    readonly SE_AUNIT_TO_PARSEC: number;
    readonly SE_MAX_STNAME: 256;
    readonly SE_SIDBITS: 256;
    readonly SE_SIDBIT_ECL_T0: 256;
    readonly SE_SIDBIT_SSY_PLANE: 512;
    readonly SE_SIDBIT_USER_UT: 1024;
    readonly SE_BIT_DISC_CENTER: 256;
    readonly SE_BIT_DISC_BOTTOM: 8192;
    readonly SE_BIT_GEOCTR_NO_ECL_LAT: 128;
    readonly SE_BIT_NO_REFRACTION: 512;
    readonly SE_BIT_CIVIL_TWILIGHT: 1024;
    readonly SE_BIT_NAUTIC_TWILIGHT: 2048;
    readonly SE_BIT_ASTRO_TWILIGHT: 4096;
    readonly SE_BIT_FIXED_DISC_SIZE: 16384;
    readonly TJD_INVALID: 99999999;
    readonly SIMULATE_VICTORVB: 1;
    readonly SE_PHOTOPIC_FLAG: 0;
    readonly SE_SCOTOPIC_FLAG: 1;
    readonly SE_MIXEDOPIC_FLAG: 2;
    readonly SE_INTP_APOG: 21;
    readonly SE_INTP_PERG: 22;
    readonly SE_NPLANETS: 23;
    readonly SE_AST_OFFSET: 10000;
    readonly SE_VARUNA: 30000;
    readonly SE_FICT_OFFSET: 40;
    readonly SE_FICT_OFFSET_1: 39;
    readonly SE_FICT_MAX: 999;
    readonly SE_NFICT_ELEM: 15;
    readonly SE_COMET_OFFSET: 1000;
    readonly SE_NALL_NAT_POINTS: 38;
    readonly SE_CUPIDO: 40;
    readonly SE_HADES: 41;
    readonly SE_ZEUS: 42;
    readonly SE_KRONOS: 43;
    readonly SE_APOLLON: 44;
    readonly SE_ADMETOS: 45;
    readonly SE_VULKANUS: 46;
    readonly SE_POSEIDON: 47;
    readonly SE_ISIS: 48;
    readonly SE_NIBIRU: 49;
    readonly SE_HARRINGTON: 50;
    readonly SE_NEPTUNE_LEVERRIER: 51;
    readonly SE_NEPTUNE_ADAMS: 52;
    readonly SE_PLUTO_LOWELL: 53;
    readonly SE_PLUTO_PICKERING: 54;
    readonly SE_VULCAN: 55;
    readonly SE_WHITE_MOON: 56;
    readonly SE_PROSERPINA: 57;
    readonly SE_WALDEMATH: 58;
    readonly SE_FIXSTAR: -10;
    readonly SE_ASC: 0;
    readonly SE_MC: 1;
    readonly SE_ARMC: 2;
    readonly SE_VERTEX: 3;
    readonly SE_EQUASC: 4;
    readonly SE_COASC1: 5;
    readonly SE_COASC2: 6;
    readonly SE_POLASC: 7;
    readonly SE_NASCMC: 8;
    readonly SEFLG_SPEED3: 128;
    readonly SEFLG_ASTROMETRIC: 1536;
    readonly SEFLG_ORBEL_AA: 32768;
    readonly SEFLG_ICRS: 131072;
    readonly SEFLG_DPSIDEPS_1980: 262144;
    readonly SEFLG_JPLHOR: 262144;
    readonly SEFLG_JPLHOR_APPROX: 524288;
    readonly SEFLG_DEFAULTEPH: 2;
    readonly SE_SIDM_USHASHASHI: 4;
    readonly SE_SIDM_DJWHAL_KHUL: 6;
    readonly SE_SIDM_YUKTESHWAR: 7;
    readonly SE_SIDM_JN_BHASIN: 8;
    readonly SE_SIDM_BABYL_KUGLER1: 9;
    readonly SE_SIDM_BABYL_KUGLER2: 10;
    readonly SE_SIDM_BABYL_KUGLER3: 11;
    readonly SE_SIDM_BABYL_HUBER: 12;
    readonly SE_SIDM_BABYL_ETPSC: 13;
    readonly SE_SIDM_ALDEBARAN_15TAU: 14;
    readonly SE_SIDM_HIPPARCHOS: 15;
    readonly SE_SIDM_SASSANIAN: 16;
    readonly SE_SIDM_GALCENT_0SAG: 17;
    readonly SE_SIDM_J2000: 18;
    readonly SE_SIDM_J1900: 19;
    readonly SE_SIDM_B1950: 20;
    readonly SE_SIDM_SURYASIDDHANTA: 21;
    readonly SE_SIDM_SURYASIDDHANTA_MSUN: 22;
    readonly SE_SIDM_ARYABHATA: 23;
    readonly SE_SIDM_ARYABHATA_MSUN: 24;
    readonly SE_SIDM_SS_REVATI: 25;
    readonly SE_SIDM_SS_CITRA: 26;
    readonly SE_SIDM_TRUE_CITRA: 27;
    readonly SE_SIDM_TRUE_REVATI: 28;
    readonly SE_SIDM_TRUE_PUSHYA: 29;
    readonly SE_SIDM_GALCENT_RGILBRAND: 30;
    readonly SE_SIDM_GALEQU_IAU1958: 31;
    readonly SE_SIDM_GALEQU_TRUE: 32;
    readonly SE_SIDM_GALEQU_MULA: 33;
    readonly SE_SIDM_GALALIGN_MARDYKS: 34;
    readonly SE_SIDM_TRUE_MULA: 35;
    readonly SE_SIDM_GALCENT_MULA_WILHELM: 36;
    readonly SE_SIDM_ARYABHATA_522: 37;
    readonly SE_SIDM_BABYL_BRITTON: 38;
    readonly SE_SIDM_TRUE_SHEORAN: 39;
    readonly SE_SIDM_GALCENT_COCHRANE: 40;
    readonly SE_SIDM_GALEQU_FIORENZA: 41;
    readonly SE_SIDM_VALENS_MOON: 42;
    readonly SE_SIDM_LAHIRI_1940: 43;
    readonly SE_SIDM_LAHIRI_VP285: 44;
    readonly SE_SIDM_KRISHNAMURTI_VP291: 45;
    readonly SE_SIDM_LAHIRI_ICRC: 46;
    readonly SE_SIDM_USER: 255;
    readonly SE_NSIDM_PREDEF: 47;
    readonly SE_NODBIT_MEAN: 1;
    readonly SE_NODBIT_OSCU: 2;
    readonly SE_NODBIT_OSCU_BAR: 4;
    readonly SE_NODBIT_FOPOINT: 256;
    readonly SE_ECL_NUT: -1;
    readonly SE_ECL_CENTRAL: 1;
    readonly SE_ECL_NONCENTRAL: 2;
    readonly SE_ECL_TOTAL: 4;
    readonly SE_ECL_ANNULAR: 8;
    readonly SE_ECL_PARTIAL: 16;
    readonly SE_ECL_ANNULAR_TOTAL: 32;
    readonly SE_ECL_PENUMBRAL: 64;
    readonly SE_ECL_ALLTYPES_SOLAR: 63;
    readonly SE_ECL_ALLTYPES_LUNAR: 84;
    readonly SE_ECL_VISIBLE: 128;
    readonly SE_ECL_MAX_VISIBLE: 256;
    readonly SE_ECL_1ST_VISIBLE: 512;
    readonly SE_ECL_PARTBEG_VISIBLE: 512;
    readonly SE_ECL_2ND_VISIBLE: 1024;
    readonly SE_ECL_TOTBEG_VISIBLE: 1024;
    readonly SE_ECL_3RD_VISIBLE: 2048;
    readonly SE_ECL_TOTEND_VISIBLE: 2048;
    readonly SE_ECL_4TH_VISIBLE: 4096;
    readonly SE_ECL_PARTEND_VISIBLE: 4096;
    readonly SE_ECL_PENUMBBEG_VISIBLE: 8192;
    readonly SE_ECL_PENUMBEND_VISIBLE: 16384;
    readonly SE_ECL_OCC_BEG_DAYLIGHT: 8192;
    readonly SE_ECL_OCC_END_DAYLIGHT: 16384;
    readonly SE_ECL_ONE_TRY: 32768;
    readonly SE_ECL2HOR: 0;
    readonly SE_EQU2HOR: 1;
    readonly SE_HOR2ECL: 0;
    readonly SE_HOR2EQU: 1;
    readonly SE_SPLIT_DEG_KEEP_SIGN: 16;
    readonly SE_SPLIT_DEG_KEEP_DEG: 32;
    readonly SE_SPLIT_DEG_NAKSHATRA: 1024;
    readonly SE_HELIACAL_RISING: 1;
    readonly SE_HELIACAL_SETTING: 2;
    readonly SE_MORNING_FIRST: 1;
    readonly SE_EVENING_LAST: 2;
    readonly SE_EVENING_FIRST: 3;
    readonly SE_MORNING_LAST: 4;
    readonly SE_ACRONYCHAL_RISING: 5;
    readonly SE_ACRONYCHAL_SETTING: 6;
    readonly SE_COSMICAL_SETTING: 6;
    readonly SE_HELFLAG_LONG_SEARCH: 128;
    readonly SE_HELFLAG_HIGH_PRECISION: 256;
    readonly SE_HELFLAG_OPTICAL_PARAMS: 512;
    readonly SE_HELFLAG_NO_DETAILS: 1024;
    readonly SE_HELFLAG_SEARCH_1_PERIOD: 2048;
    readonly SE_HELFLAG_VISLIM_DARK: 4096;
    readonly SE_HELFLAG_VISLIM_NOMOON: 8192;
    readonly SE_HELFLAG_VISLIM_PHOTOPIC: 16384;
    readonly SE_HELFLAG_VISLIM_SCOTOPIC: 32768;
    readonly SE_HELFLAG_AV: 65536;
    readonly SE_HELFLAG_AVKIND_VR: 65536;
    readonly SE_HELFLAG_AVKIND_PTO: 131072;
    readonly SE_HELFLAG_AVKIND_MIN7: 262144;
    readonly SE_HELFLAG_AVKIND_MIN9: 524288;
    readonly SE_HELFLAG_AVKIND: 983040;

    /**
     * Initialize the Swiss Ephemeris WebAssembly module
     */
    initSwissEph(): Promise<void>;

    /**
     * Calculate Julian Day Number
     */
    julday(year: number, month: number, day: number, hour: number): number;

    /**
     * Calculate planetary positions (Universal Time)
     */
    calc_ut(jd: number, planet: number, flags: number): Float64Array;

    /**
     * Like calc_ut(), but also returns the flags the C library actually used and
     * its warning text ('' if none). When no .se1 file covers the date, the C
     * library falls back to Moshier if it supports the body and date (`retflag`
     * then has SEFLG_MOSEPH set instead of SEFLG_SWIEPH); otherwise this throws.
     * `xx` is [longitude, latitude, distance, and their speeds].
     */
    calc_ut_ex(jd: number, planet: number, flags: number): {
      xx: Float64Array;
      retflag: number;
      warning: string;
    };

    /**
     * Calculate planetary positions with detailed output
     */
    calc(jd: number, planet: number, flags: number): {
      longitude: number;
      latitude: number;
      distance: number;
      longitudeSpeed: number;
      latitudeSpeed: number;
      distanceSpeed: number;
    };

    /**
     * Like calc(), but also returns the flags the C library actually used and
     * its warning text ('' if none). When no .se1 file covers the date, the C
     * library falls back to Moshier if it supports the body and date (`retflag`
     * then has SEFLG_MOSEPH set instead of SEFLG_SWIEPH); otherwise this throws.
     * `xx` is [longitude, latitude, distance, and their speeds].
     */
    calc_ex(jd: number, planet: number, flags: number): {
      xx: Float64Array;
      retflag: number;
      warning: string;
    };

    /**
     * Calculate Delta T (difference between Terrestrial Time and Universal Time)
     */
    deltat(jd: number): number;

    /**
     * Calculate sidereal time
     */
    sidtime(jd: number): number;

    /**
     * Convert UTC time to Julian Day. Throws if the date or time is invalid.
     */
    utc_to_jd(year: number, month: number, day: number, hour: number, minute: number, second: number, gregflag: number): {
      julianDayET: number;
      julianDayUT: number;
    };

    /**
     * Convert Julian Day back to calendar date
     */
    revjul(jd: number, gregflag: number): {
      year: number;
      month: number;
      day: number;
      hour: number;
    };

    /**
     * Convert calendar date to Julian Day. `calendar` is 'g' / SE_GREG_CAL or
     * 'j' / SE_JUL_CAL. Throws if the date does not exist.
     */
    date_conversion(year: number, month: number, day: number, hour: number, calendar: 'g' | 'G' | 'j' | 'J' | 'gregorian' | 'julian' | number): number;

    /**
     * Normalize degrees to 0-360 range
     */
    degnorm(degrees: number): number;

    /**
     * Split decimal degrees into components
     */
    split_deg(degrees: number, roundflag: number): {
      degree: number;
      min: number;
      second: number;
      fraction: number;
      sign: number;
    };

    /**
     * Get day of week for Julian Day
     */
    day_of_week(jd: number): number;

    /**
     * Set sidereal calculation mode
     */
    set_sid_mode(sidmode: number, t0: number, ayan_t0: number): void;

    /**
     * Get ayanamsa value for sidereal calculations
     */
    get_ayanamsa(jd: number): number;

    /**
     * Get Swiss Ephemeris version
     */
    version(): string;

    /**
     * Get planet name
     */
    get_planet_name(planet: number): string;

    /**
     * Set topocentric location
     */
    set_topo(longitude: number, latitude: number, altitude: number): void;

    /**
     * Calculate fixed star positions. Returns null on error.
     */
    fixstar(starname: string | null, jd: number, flags: number): Float64Array | null;

    /**
     * Calculate fixed star positions (UT). Returns null on error.
     */
    fixstar_ut(starname: string | null, jd: number, flags: number): Float64Array | null;

    /**
     * Get fixed star magnitude. Returns null on error.
     */
    fixstar_mag(starname: string | null): number | null;

    /**
     * Calculate fixed star positions (faster catalog variant). Returns null on error.
     */
    fixstar2(starname: string | null, jd: number, flags: number): Float64Array | null;

    /**
     * Calculate fixed star positions (faster catalog variant, UT). Returns null on error.
     */
    fixstar2_ut(starname: string | null, jd: number, flags: number): Float64Array | null;

    /**
     * Get fixed star magnitude (faster catalog variant). Returns null on error.
     */
    fixstar2_mag(starname: string | null): number | null;

    /**
     * Calculate house cusps and ascendant/mc points
     */
    houses(jd: number, latitude: number, longitude: number, hsys: string): HousesResult;

    /**
     * Calculate house cusps with an ephemeris flag (e.g. sidereal)
     */
    houses_ex(jd: number, iflag: number, latitude: number, longitude: number, hsys: string): HousesResult;

    /**
     * Calculate house cusps (extended, with speeds available in the C API)
     */
    houses_ex2(jd: number, iflag: number, latitude: number, longitude: number, hsys: string): HousesResult;

    /**
     * Calculate house cusps directly from ARMC (sidereal time) and obliquity.
     * The Sunshine system ('I') also needs the Sun's declination in degrees and
     * throws without it.
     */
    houses_armc(armc: number, geolat: number, eps: number, hsys: string, sunDeclination?: number): HousesResult;

    /**
     * Calculate house cusps from ARMC (extended variant). `sunDeclination` as in
     * houses_armc.
     */
    houses_armc_ex2(armc: number, geolat: number, eps: number, hsys: string, sunDeclination?: number): HousesResult;

    /**
     * Calculate house position for a planet. For house system 'I', call
     * houses(..., 'I') first: C reuses the Sun's declination from it.
     */
    house_pos(armc: number, geolat: number, eps: number, hsys: string, lon: number, lat: number): number;

    /**
     * Convert ecliptic/equatorial coordinates to horizontal (azimuth/altitude)
     */
    azalt(tjd_ut: number, calc_flag: number, geopos: ArrayLike<number>, atpress: number, attemp: number, xin: ArrayLike<number>): HorizontalCoordinates;

    /**
     * Convert horizontal coordinates back to ecliptic/equatorial
     */
    azalt_rev(tjd_ut: number, calc_flag: number, geopos: ArrayLike<number>, xin: ArrayLike<number>): EquatorialCoordinates;

    /**
     * Rise, set or transit time. `rsmi` selects the event (SE_CALC_RISE,
     * SE_CALC_SET, SE_CALC_MTRANSIT, SE_CALC_ITRANSIT). `starname` is '' for a
     * planet. `geopos` = [lon, lat, alt]. Returns tret (time in tret[0]), or null
     * on error or if the body does not rise or set (see getLastError()).
     */
    rise_trans(jd: number, planet: number, starname: string | null, epheFlag: number, rsmi: number, geopos: ArrayLike<number>, atpress: number, attemp: number): Float64Array | null;

    /**
     * As rise_trans but with an explicit horizon height (horhgt, degrees).
     */
    rise_trans_true_hor(jd: number, planet: number, starname: string | null, epheFlag: number, rsmi: number, geopos: ArrayLike<number>, atpress: number, attemp: number, horhgt: number): Float64Array | null;

    /**
     * Phase, phase angle, elongation, apparent diameter and magnitude (ET). Returns null on error.
     */
    pheno(jd: number, planet: number, flags: number): Float64Array | null;

    /**
     * Phase and related data (UT). Returns null on error.
     */
    pheno_ut(jd: number, planet: number, flags: number): Float64Array | null;

    /**
     * Atmospheric refraction. `calcFlag` is SE_TRUE_TO_APP or SE_APP_TO_TRUE.
     * Returns the converted altitude in degrees.
     */
    refrac(inalt: number, atpress: number, attemp: number, calcFlag: number): number;

    /**
     * Extended atmospheric refraction. Returns the converted altitude plus the
     * detailed dret components.
     */
    refrac_extended(inalt: number, geoalt: number, atpress: number, attemp: number, lapseRate: number, calcFlag: number): RefracExtendedResult;

    /**
     * Nodes and apsides (ET). Returns { error } on failure.
     */
    nod_aps(jd: number, planet: number, flags: number, method: number): NodesApsidesResult;

    /**
     * Nodes and apsides (UT). Returns { error } on failure.
     */
    nod_aps_ut(jd: number, planet: number, flags: number, method: number): NodesApsidesResult;

    /**
     * Osculating orbital elements (up to 50 values). Returns null on error.
     */
    get_orbital_elements(jd: number, planet: number, flags: number): Float64Array | null;

    /**
     * Max, min and true distance of a planet over its orbit. Returns null on error.
     */
    orbit_max_min_true_distance(jd: number, planet: number, flags: number): OrbitDistance | null;

    /**
     * Heliacal rising/setting event times. Returns null on error.
     * geoPos = [lon, lat, alt]; atmosData = [pressure, temp, humidity, meteoRange];
     * observerData = 6 observer parameters.
     */
    heliacal_ut(jdStart: number, geoPos: ArrayLike<number>, atmosData: ArrayLike<number>, observerData: ArrayLike<number>, objectName: string, eventType: number, flags: number): Float64Array | null;

    /**
     * Heliacal phenomena details. Returns null on error.
     */
    heliacal_pheno_ut(jd: number, geoPos: ArrayLike<number>, atmosData: ArrayLike<number>, observerData: ArrayLike<number>, objectName: string, eventType: number, heliacalFlag: number): Float64Array | null;

    /**
     * Visual limiting magnitude for an object. Returns null on error.
     */
    vis_limit_mag(jd: number, geoPos: ArrayLike<number>, atmosData: ArrayLike<number>, observerData: ArrayLike<number>, objectName: string, heliacalFlag: number): Float64Array | null;

    /**
     * Geographic position of greatest solar eclipse (geopos) plus attributes.
     * Returns null on error.
     */
    sol_eclipse_where(jd: number, flags: number): EclipseWhere | null;

    /**
     * Geographic position of a lunar occultation plus attributes. `starName`
     * is '' for a planet. Returns null on error.
     */
    lun_occult_where(jd: number, planet: number, starName: string | null, flags: number): EclipseWhere | null;

    /**
     * Solar eclipse attributes for a given observer. `geopos` = [lon, lat, alt].
     * Returns null on error.
     */
    sol_eclipse_how(jd: number, flags: number, geopos: ArrayLike<number>): EclipseHow | null;

    /**
     * Local circumstances of the next/previous solar eclipse for an observer.
     * `geopos` = [lon, lat, alt]. Returns null on error.
     */
    sol_eclipse_when_loc(jdStart: number, flags: number, geopos: ArrayLike<number>, backward: number): EclipseWhen | null;

    /**
     * Local circumstances of the next/previous lunar occultation for an observer.
     * Returns null on error.
     */
    lun_occult_when_loc(jdStart: number, planet: number, starName: string | null, flags: number, geopos: ArrayLike<number>, backward: number): EclipseWhen | null;

    /**
     * Global search for the next/previous solar eclipse. Returns null on error.
     */
    sol_eclipse_when_glob(jdStart: number, flags: number, eclipseType: number, backward: number): EclipseTimes | null;

    /**
     * Global search for the next/previous lunar occultation. Returns null on error.
     */
    lun_occult_when_glob(jdStart: number, planet: number, starName: string | null, flags: number, eclipseType: number, backward: number): EclipseTimes | null;

    /**
     * Lunar eclipse attributes for a given observer. `geopos` = [lon, lat, alt].
     * Returns null on error.
     */
    lun_eclipse_how(jd: number, flags: number, geopos: ArrayLike<number>): EclipseHow | null;

    /**
     * Global search for the next/previous lunar eclipse. Returns null on error.
     */
    lun_eclipse_when(jdStart: number, flags: number, eclipseType: number, backward: number): EclipseTimes | null;

    /**
     * Local circumstances of the next/previous lunar eclipse for an observer.
     * `geopos` = [lon, lat, alt]. Returns null on error.
     */
    lun_eclipse_when_loc(jdStart: number, flags: number, geopos: ArrayLike<number>, backward: number): EclipseWhen | null;

    /**
     * Set the ephemeris file search path (virtual filesystem path, e.g. 'sweph')
     */
    set_ephe_path(path: string): string;

    /**
     * Set the JPL ephemeris file name
     */
    set_jpl_file(filename: string): string;

    /**
     * Set atmospheric lapse rate used by refraction
     */
    set_lapse_rate(lapseRate: number): void;

    /**
     * Get the current tidal acceleration of the Moon
     */
    get_tid_acc(): number;

    /**
     * Set the tidal acceleration of the Moon
     */
    set_tid_acc(acceleration: number): void;

    /**
     * Equation of time (difference between apparent and mean solar time).
     * Throws if the C library cannot compute it.
     */
    time_equ(jd: number): number;

    /**
     * Sidereal time with explicit obliquity and nutation
     */
    sidtime0(jd: number, eps: number, nut: number): number;

    /**
     * Ayanamsa (UT)
     */
    get_ayanamsa_ut(jd: number): number;

    /**
     * Ayanamsa with ephemeris flag (ET). Returns null on error.
     */
    get_ayanamsa_ex(jd: number, ephemerisFlag: number): number | null;

    /**
     * Ayanamsa with ephemeris flag (UT). Returns null on error.
     */
    get_ayanamsa_ex_ut(jd: number, ephemerisFlag: number): number | null;

    /**
     * Name of a sidereal (ayanamsa) mode
     */
    get_ayanamsa_name(siderealMode: number): string;

    /**
     * Convert ET Julian Day to UTC calendar components
     */
    jdet_to_utc(jd: number, gregflag: number): UTCDateComponents;

    /**
     * Convert UT1 Julian Day to UTC calendar components
     */
    jdut1_to_utc(jd: number, gregflag: number): UTCDateComponents;

    /**
     * Apply a timezone offset to a UTC date, returning local calendar components
     */
    utc_time_zone(year: number, month: number, day: number, hour: number, minute: number, second: number, timezone: number): UTCDateComponents;

    /**
     * Transform ecliptic/equatorial coordinates (3 values in, 3 out)
     */
    cotrans(xpo: ArrayLike<number>, eps: number): number[];

    /**
     * Transform coordinates including speed (6 values in, 6 out)
     */
    cotrans_sp(xpo: ArrayLike<number>, eps: number): number[];

    /**
     * Normalize an angle in radians to [0, 2π)
     */
    radnorm(angle: number): number;

    /**
     * Midpoint of two angles in radians
     */
    rad_midp(x1: number, x2: number): number;

    /**
     * Midpoint of two angles in degrees
     */
    deg_midp(x1: number, x2: number): number;

    /**
     * Normalize centiseconds to [0, 360°)
     */
    csnorm(p: number): number;

    /**
     * Round centiseconds to the nearest second
     */
    csroundsec(x: number): number;

    /**
     * Round a double to a long (centiseconds helper)
     */
    d2l(x: number): number;

    /**
     * Difference of two angles in centiseconds, normalized [0, 360°)
     */
    difcsn(p1: number, p2: number): number;

    /**
     * Difference of two angles in degrees, normalized [0, 360°)
     */
    difdegn(p1: number, p2: number): number;

    /**
     * Difference of two angles in centiseconds, normalized [-180°, 180°)
     */
    difcs2n(p1: number, p2: number): number;

    /**
     * Difference of two angles in degrees, normalized [-180°, 180°)
     */
    difdeg2n(p1: number, p2: number): number;

    /**
     * Difference of two angles in radians, normalized [-π, π)
     */
    difrad2n(p1: number, p2: number): number;

    /**
     * Format centiseconds as a time string
     */
    cs2timestr(t: number, sep: string, suppressZero: boolean): string;

    /**
     * Format centiseconds as a longitude/latitude string
     */
    cs2lonlatstr(t: number, pChar: string, mChar: string): string;

    /**
     * Format centiseconds as a degree string
     */
    cs2degstr(t: number): string;

    /**
     * Delta T with an explicit ephemeris flag (recommended over deltat)
     */
    deltat_ex(jd: number, ephemerisFlag: number): number;

    /**
     * Name of a house system given its single-letter code (e.g. 'P')
     */
    house_name(hsys: string): string;

    /**
     * Julian Day (ET) when the Sun next crosses ecliptic longitude x2cross.
     * Throws if it cannot be computed.
     */
    solcross(x2cross: number, jdET: number, flags: number): number;

    /**
     * Julian Day (UT) when the Sun next crosses ecliptic longitude x2cross.
     * Throws if it cannot be computed.
     */
    solcross_ut(x2cross: number, jdUT: number, flags: number): number;

    /**
     * Julian Day (ET) when the Moon next crosses ecliptic longitude x2cross.
     * Throws if it cannot be computed.
     */
    mooncross(x2cross: number, jdET: number, flags: number): number;

    /**
     * Julian Day (UT) when the Moon next crosses ecliptic longitude x2cross.
     * Throws if it cannot be computed.
     */
    mooncross_ut(x2cross: number, jdUT: number, flags: number): number;

    /**
     * Julian Day (ET) when the Moon next crosses its node, with node position.
     * Throws if it cannot be computed.
     */
    mooncross_node(jdET: number, flags: number): MoonNodeCrossing;

    /**
     * Julian Day (UT) when the Moon next crosses its node, with node position.
     * Throws if it cannot be computed.
     */
    mooncross_node_ut(jdUT: number, flags: number): MoonNodeCrossing;

    /**
     * Julian Day (ET) when a planet crosses longitude x2cross heliocentrically.
     * Returns null on error.
     */
    helio_cross(planet: number, x2cross: number, jdET: number, flags: number, direction: number): number | null;

    /**
     * Julian Day (UT) when a planet crosses longitude x2cross heliocentrically.
     * Returns null on error.
     */
    helio_cross_ut(planet: number, x2cross: number, jdUT: number, flags: number, direction: number): number | null;

    /**
     * Gauquelin sector position of a planet or star. Returns null on error.
     */
    gauquelin_sector(t_ut: number, planet: number, starname: string | null, flags: number, method: number, geopos: ArrayLike<number>, atpress: number, attemp: number): number | null;

    /**
     * Planetocentric position: planet as seen from body `center`. Returns 6
     * values (longitude, latitude, distance, and their speeds) or null on error.
     */
    calc_pctr(jd: number, planet: number, center: number, flags: number): Float64Array | null;

    /**
     * Local apparent time to local mean time. Returns the resulting Julian Day;
     * throws if the C library cannot compute it.
     */
    lat_to_lmt(jdLat: number, geolon: number): number;

    /**
     * Local mean time to local apparent time. Returns the resulting Julian Day;
     * throws if the C library cannot compute it.
     */
    lmt_to_lat(jdLmt: number, geolon: number): number;

    /**
     * Path of the loaded library. Always '' in WebAssembly.
     */
    get_library_path(): string;

    /**
     * Metadata of a currently open ephemeris file (0 = planets, 1 = moon, ...)
     */
    get_current_file_data(fileIndex: number): CurrentFileData;

    /**
     * Set a user-defined Delta T value (in days)
     */
    set_delta_t_userdef(dt: number): void;

    /**
     * Enable or disable interpolation of nutation between tabulated values
     */
    set_interpolate_nut(doInterpolate: boolean): void;

    /**
     * Query the astronomical models (precession, nutation, ...) currently in use
     */
    get_astro_models(flags: number): AstroModels;

    /**
     * Select astronomical models (precession, nutation, ...)
     */
    set_astro_models(models: string, flags: number): void;

    /**
     * The most recent error or warning from the last method that can fail, or ''
     * if it succeeded cleanly. Read it after a null / { error } result. After a
     * successful call it holds the C warning, if any (e.g. the Moshier fallback).
     */
    getLastError(): string;

    /**
     * Close Swiss Ephemeris and free memory. Does nothing before initSwissEph().
     */
    close(): void;
  }

  /**
   * Planet position result from calc_ut
   */
  export interface PlanetPosition {
    longitude: number;
    latitude: number;
    distance: number;
    speed: number;
  }

  /**
   * Detailed planet position result from calc
   */
  export interface DetailedPlanetPosition {
    longitude: number;
    latitude: number;
    distance: number;
    longitudeSpeed: number;
    latitudeSpeed: number;
    distanceSpeed: number;
  }

  /**
   * Date components
   */
  export interface DateComponents {
    year: number;
    month: number;
    day: number;
    hour: number;
  }

  /**
   * Julian Day result from UTC conversion
   */
  export interface JulianDayResult {
    julianDayET: number;
    julianDayUT: number;
  }

  /**
   * Degree splitting result
   */
  export interface DegreeSplit {
    degree: number;
    min: number;
    second: number;
    fraction: number;
    sign: number;
  }

  /**
   * House calculation result.
   *
   * `cusps` holds 13 doubles; cusps[1]..cusps[12] are the house cusps in
   * degrees and cusps[0] is unused. House system 'G' (Gauquelin) returns 37
   * doubles, for sectors 1 to 36.
   *
   * Where a system is undefined (e.g. Placidus within the polar circles) the
   * C library returns Porphyry cusps instead, and getLastError() says so.
   *
   * `ascmc` holds 10 doubles:
   * [0] Ascendant, [1] MC, [2] ARMC, [3] Vertex, [4] equatorial ascendant,
   * [5] co-ascendant (Koch), [6] co-ascendant (Munkasey), [7] polar ascendant,
   * [8] reserved, [9] the Sun's declination for house system 'I', otherwise 0.
   */
  export interface HousesResult {
    cusps: Float64Array;
    ascmc: Float64Array;
  }

  /**
   * UTC calendar components (from jdet_to_utc / jdut1_to_utc / utc_time_zone)
   */
  export interface UTCDateComponents {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  }

  /**
   * Ephemeris file metadata from get_current_file_data
   */
  export interface CurrentFileData {
    path: string;
    start: number;
    end: number;
    denum: number;
  }

  /**
   * Astronomical model strings from get_astro_models
   */
  export interface AstroModels {
    models: string;
    details: string;
  }

  /**
   * Result of *_eclipse_where / lun_occult_where: geographic position plus the
   * 20-element attribute array. `retFlag` carries the eclipse-type bits.
   */
  export interface EclipseWhere {
    retFlag: number;
    geopos: Float64Array;
    attr: Float64Array;
  }

  /**
   * Result of *_eclipse_how: the 20-element attribute array for an observer.
   */
  export interface EclipseHow {
    retFlag: number;
    attr: Float64Array;
  }

  /**
   * Result of the global eclipse/occultation searches (*_when / *_when_glob):
   * event times in tret.
   */
  export interface EclipseTimes {
    retFlag: number;
    tret: Float64Array;
  }

  /**
   * Result of the local eclipse searches (*_when_loc): event times plus the
   * observer attribute array.
   */
  export interface EclipseWhen {
    retFlag: number;
    tret: Float64Array;
    attr: Float64Array;
  }

  /**
   * Moon node-crossing result from mooncross_node / mooncross_node_ut
   */
  export interface MoonNodeCrossing {
    jd: number;
    lon: number;
    lat: number;
  }

  /**
   * Orbit distance extremes returned by orbit_max_min_true_distance
   */
  export interface OrbitDistance {
    maxDistance: number;
    minDistance: number;
    trueDistance: number;
  }

  /**
   * Horizontal coordinates returned by azalt
   */
  export interface HorizontalCoordinates {
    azimuth: number;
    trueAltitude: number;
    apparentAltitude: number;
  }

  /**
   * Equatorial coordinates returned by azalt_rev (distance is always 1)
   */
  export interface EquatorialCoordinates {
    ra: number;
    dec: number;
    distance: number;
  }

  /**
   * Nodes and apsides result. Each of the four arrays holds 6 doubles
   * (position + speed). On error only `error` (the negative C return code) is
   * present.
   */
  export type NodesApsidesResult =
    | {
        ascending: number[];
        descending: number[];
        perihelion: number[];
        aphelion: number[];
        asc_node: number;
        desc_node: number;
        peri_lon: number;
        aphe_lon: number;
      }
    | { error: number };

  /**
   * Extended refraction result from refrac_extended
   */
  export interface RefracExtendedResult {
    converted: number;
    trueAltitude: number;
    apparentAltitude: number;
    refraction: number;
    dip: number;
  }
}
