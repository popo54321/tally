// What the work since the baseline (tests/baseline.json) changes on purpose. Anything that differs from the
// baseline and is not listed here fails the checks.
//   pictures and card text:  a pattern on the picture's name, e.g. /\/workout\/\d+-cardLog$/
//   calculations:            'calc:<case name>', e.g. 'calc:coachNext'
//   wording:                 'text:<key>', e.g. 'text:rt.title'
//   add moved: true when only the picture may shift (a card above it grew); its words must still match.
// Say why next to each one. When the baseline moves forward (after a review, and at every publish), empty this list.
export const EXPECTED = [
  { what: 'text:gap.*', why: '10.5: missed days fill themselves; the Fill all button is gone' },
  { what: 'text:odd.*', why: '10.5: a pop-up asks about a day that looks wrong' },
  { what: 'text:col.est', why: '10.5: the colour of estimated numbers' },
  { what: 'calc:lists identical', why: '10.5: one more theme colour, Estimated numbers, in the list and the presets' },
  { what: 'calc:weekTrendChange', why: '10.5: no weekly change against a weigh-in from before a trip (over 14 days before the week)' },
  { what: 'calc:lastNumOf/deltaOf', why: '10.5: no 7- or 30-day change against a weigh-in from long before that' },
  { what: 'text:rev.notrend', why: '10.5: says how recent that weigh-in has to be' },
  // { what: /\/workout\/\d+-cardLog$/, why: 'example: the workout card gets a new button' },
];

/** The entry that allows this difference, if any. */
export const expected = name => EXPECTED.find(e => typeof e.what === 'string' ? e.what === name || (e.what.endsWith('*') && name.startsWith(e.what.slice(0, -1))) : e.what.test(name)) || null;
