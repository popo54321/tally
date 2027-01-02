// What the work since the baseline (tests/baseline.json) changes on purpose. Anything that differs from the
// baseline and is not listed here fails the checks.
//   pictures and card text:  a pattern on the picture's name, e.g. /\/workout\/\d+-cardLog$/
//   calculations:            'calc:<case name>', e.g. 'calc:coachNext'
//   wording:                 'text:<key>', e.g. 'text:rt.title'
//   add moved: true when only the picture may shift (a card above it grew); its words must still match.
// Say why next to each one. When the baseline moves forward (after a review, and at every publish), empty this list.
export const EXPECTED = [
  // 11.1 changes only 'jr.*' and 'meth.jr.*', which are listed below with 11.0.
  { what: 'calc:lists identical', why: '11.0: ten new stretches, yoga mat and block, a new kit group; 11.2: nine more kinds of kit, 24 stretches' },
  { what: /^text:(eq|sxlib)\.(slant|foot_rocker|rocker|wheel|bolster|chair|wall_bars|bars|slider|leg_stretcher|machine_split|toe_spacers|spacer|kb_squat)/, why: '11.2: more stretching kit and its stretches' },
  { what: 'text:rev.aiall', why: '11.3: says what Copy for your AI copies, now that it sits under This Week' },
  { what: 'text:jr.*', why: '11.0: the Stretching Journey' },
  { what: 'text:tab.*', why: '11.0: names of the tabs' },
  { what: 'text:lay.*', why: '11.0: tabs and long lists' },
  { what: 'text:why.*', why: '11.0: titles of folded explanations' },
  { what: 'text:week.*', why: '11.0: the week in one row' },
  { what: 'text:sxlib.block_*', why: '11.0: stretches with a yoga block' },
  { what: 'text:sxlib.half_split', why: '11.0: stretches with a yoga block' },
  { what: 'text:sxlib.leg_lifts', why: '11.0: new stretch for the journey' },
  { what: 'text:sxlib.toe_*', why: '11.0: toe drills for the journey' },
  { what: 'text:eq.yoga_*', why: '11.0: yoga mat and block in My Gym' },
  { what: /^text:gym\.(comfort|grp\.cardio|grp\.stretch)$/, why: '11.0: a Stretching kit group in My Gym' },
  { what: /^text:mob\.(eachside|journey)$/, why: '11.0: stretches done one side at a time' },
  { what: 'text:meth.jr.*', why: '11.0: where the journey’s minutes come from' },
  { what: 'text:tour.journey.*', why: '11.0: a tour step for the journey' },
  // { what: /\/workout\/\d+-cardLog$/, why: 'example: the workout card gets a new button' },
];

/** The entry that allows this difference, if any. */
export const expected = name => EXPECTED.find(e => typeof e.what === 'string' ? e.what === name || (e.what.endsWith('*') && name.startsWith(e.what.slice(0, -1))) : e.what.test(name)) || null;
