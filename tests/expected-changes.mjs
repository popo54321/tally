// What the work since the baseline (tests/baseline.json) changes on purpose. Anything that differs from the
// baseline and is not listed here fails the checks.
//   pictures and card text:  a pattern on the picture's name, e.g. /\/workout\/\d+-cardLog$/
//   calculations:            'calc:<case name>', e.g. 'calc:coachNext'
//   wording:                 'text:<key>', e.g. 'text:rt.title'
//   add moved: true when only the picture may shift (a card above it grew); its words must still match.
// Say why next to each one. When the baseline moves forward (after a review, and at every publish), empty this list.
export const EXPECTED = [
  // { what: /\/workout\/\d+-cardLog$/, why: 'example: the workout card gets a new button' },
  { what: 'text:fill.*', why: '10.0: Fill missed days card on the Body page' },
  { what: 'text:hist.est', why: '10.0: estimated values in History' },
  { what: 'text:coach.wk', why: '10.0: coach line names the week of a deload cycle' },
  { what: 'text:coach.deload', why: '10.0: deload week advice' },
  { what: 'text:coach.lin.*', why: '10.0: linear progression advice' },
  { what: 'text:coach.wave', why: '10.0: weekly wave advice' },
  { what: 'text:coach.dup.*', why: '10.0: undulating (heavy, medium, light) advice' },
  { what: 'text:rt.prog', why: '10.0: progression method in the routine editor' },
  { what: 'text:prog.m.*', why: '10.0: progression method names and notes' },
  { what: 'text:rt.cyc*', why: '10.0: deload cycle in the routine editor and the Workout Sets card' },
];

/** The entry that allows this difference, if any. */
export const expected = name => EXPECTED.find(e => typeof e.what === 'string' ? e.what === name || (e.what.endsWith('*') && name.startsWith(e.what.slice(0, -1))) : e.what.test(name)) || null;
