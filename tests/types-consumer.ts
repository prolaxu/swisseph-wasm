// Compiled by CI with `tsc --strict`, never run: proves the published types
// accept the calls users actually write.
import SwissEph from 'swisseph-wasm';

export async function consumer(): Promise<void> {
  const swe = new SwissEph();
  await swe.initSwissEph();
  const jd: number = swe.date_conversion(2000, 1, 1, 12, swe.SE_GREG_CAL) + swe.date_conversion(2000, 1, 1, 12, 'g');
  const { xx, retflag, warning } = swe.calc_ut_ex(jd, swe.SE_MOON, swe.SEFLG_SWIEPH | swe.SEFLG_SPEED);
  const fellBack: boolean = (retflag & swe.SEFLG_MOSEPH) !== 0 && warning.length > 0;
  const rotated: number[] = swe.cotrans(xx, 23.4);
  const rise: Float64Array | null = swe.rise_trans(jd, swe.SE_SUN, null, swe.SEFLG_SWIEPH, swe.SE_CALC_RISE, [8, 47, 400], 1013.25, 15);
  const altitude: number = swe.azalt(jd, swe.SE_ECL2HOR, [8, 47, 400], 1013.25, 15, xx).trueAltitude;
  const refracted: number = swe.refrac(altitude, 1013.25, 15, swe.SE_TRUE_TO_APP);
  const houses = swe.houses(jd, 47, 8, 'P');
  const sunshine = swe.houses_armc(houses.ascmc[2], 47, 23.4, 'I', -23);
  const nodes = swe.nod_aps(jd, swe.SE_MARS, swe.SEFLG_SWIEPH, swe.SE_NODBIT_MEAN);
  const node: number | undefined = 'error' in nodes ? undefined : nodes.asc_node;
  // @ts-expect-error a null result must be handled
  rise[0];
  // @ts-expect-error constants are read-only
  swe.SE_SUN = 1;
  console.log(fellBack, rotated, rise?.[0], refracted, sunshine.cusps, node);
  swe.calc_ut(jd, swe.SE_SUN, swe.ephemeris.swisseph);
  swe.set_jpl_file(swe.ephemeris.de431);
  swe.SweModule.FS.writeFile('/sweph/extra.se1', new Uint8Array(1));
  swe.close();
}
