// The stretching journey: 73 things to be able to do, sorted by body part and, in each, into levels from easiest to
// hardest, with the stretches that get you to each one. The words are in i18n ('jr.m.<id>' what to do, 'jr.c.<id>' what counts).
// Ids are the numbers of the first list (plans/mobility-coach.md) and never change: saved results point at them.

/** Body parts, in the order they are listed and a routine goes through them. */
export const JR_AREAS = ['neck', 'shoulders', 'wrists', 'back', 'front', 'hams', 'outer', 'inner', 'ankles'] as const;
export type JrArea = typeof JR_AREAS[number];
/** How far away you are is measured in: centimetres to go, seconds held, degrees reached, or only yes and no. */
export type JrUnit = 'cm' | 's' | 'deg' | 'yes';
export interface Milestone {
  id: number; area: JrArea; unit: JrUnit;
  /** How hard it is, 1 to 10 across the whole body: sets its minutes a week and how long it takes. */
  hard: number;
  /** Measured on each side. */
  each?: true;
  /** One entry for each stretch it needs: a slot. 'a|b|c' are ways to do it, kit first and bodyweight last, and
   *  JR_ALTS adds more. '=a': the milestone itself, so kit is only used when the person picks it. */
  sx: string[];
  /** Kit the check itself needs. 'a|b': either will do. */
  kit?: string;
  /** A warning shown with it. */
  care?: 'neck' | 'knee' | 'back' | 'shoulder' | 'strength';
}
type Draft = Omit<Milestone, 'area'>;
const M = (id: number, hard: number, unit: JrUnit, sx: string, more: Partial<Milestone> = {}): Draft => ({ id, hard, unit, sx: sx.split(' '), ...more });
export interface JrPart { key: JrArea; levels: Milestone[][] }
const part = (key: JrArea, ...levels: Draft[][]): JrPart => ({ key, levels: levels.map(l => l.map(m => ({ ...m, area: key }))) });
const EACH = { each: true } as const;

/** Each body part has its own levels, easiest first, so one tight part never holds up the others. Within a level the
 *  order is easiest first too. The number after the id says how hard it is, from 1 to 10 across the whole body. */
export const JR_PARTS: JrPart[] = [
  part('neck',
    [M(60, 1, 'cm', 'neck_rotation levator', { ...EACH, care: 'neck' }),
      M(59, 1, 'cm', 'neck_circles upper_trap', { care: 'neck' }),
      M(61, 1, 'cm', 'neck_side', { ...EACH, care: 'neck' })],
  ),
  part('shoulders',
    [M(69, 2, 'yes', 'oh_triceps behind_clasp', EACH)],
    [M(39, 3, 'cm', 'behind_clasp shoulder_ext'),
      M(41, 4, 'cm', 'wall_lat wall_angels')],
    [M(42, 5, 'cm', 'wall_angels roller_chest|block_chest|doorway_chest'),
      M(37, 5, 'cm', 'strap_triceps|oh_triceps', EACH),
      M(44, 5, 's', 'passive_hang', { kit: 'pullup_bar', care: 'strength' })],
    [M(47, 6, 'cm', 'eagle_arms', EACH),
      M(43, 6, 'cm', 'stick_dislocate', { kit: 'stick', care: 'shoulder' })],
    [M(45, 7, 'cm', 'puppy stick_lat|wall_lat', { kit: 'stick' }),
      M(38, 8, 'cm', 'strap_triceps|oh_triceps sleeper', EACH)],
    [M(46, 9, 's', 'shoulder_ext', { kit: 'pullup_bar|rings', care: 'shoulder' })],
  ),
  part('wrists',
    [M(62, 1, 'cm', 'wrist_flexor'),
      M(63, 2, 'cm', 'wrist_extensor wrist_circles')],
    [M(64, 5, 'cm', 'kneel_wrist')],
    [M(40, 7, 'cm', 'reverse_prayer wrist_flexor')],
  ),
  part('back',
    [M(56, 1, 'cm', 'stick_sidebend|side_bend', EACH),
      M(57, 1, 'yes', 'cat_cow knees_chest')],
    [M(54, 2, 'deg', 'seated_twist open_book', EACH),
      M(53, 3, 'cm', 'sphinx cobra', { care: 'back' })],
    [M(55, 4, 'cm', 'open_book spinal_twist', EACH),
      M(48, 6, 'cm', 'puppy roll_thoracic|open_book')],
    [M(52, 7, 'cm', '=camel kneel_hipflex', { care: 'back' }),
      M(58, 8, 'cm', 'knees_chest seated_fold', { care: 'neck' })],
    [M(49, 8, 'cm', '=full_bridge camel puppy', { care: 'back' })],
    [M(50, 9, 'cm', '=full_bridge roll_thoracic|puppy', { care: 'back' })],
    [M(51, 10, 'cm', '=full_bridge camel', { care: 'back' })],
  ),
  part('front',
    [M(34, 1, 'cm', 'standing_quad', EACH),
      M(8, 2, 'cm', 'side_quad ankle_circles', { care: 'knee' })],
    [M(32, 3, 'cm', 'kneel_hipflex', EACH),
      M(70, 5, 'cm', 'worlds_greatest lizard', EACH)],
    [M(33, 5, 's', 'couch', { ...EACH, care: 'knee' })],
    [M(18, 9, 'cm', 'low_lunge couch half_split|pyramid block_split|front_split'),
      M(19, 9, 'cm', 'low_lunge couch half_split|pyramid block_split|front_split')],
  ),
  part('hams',
    [M(10, 3, 'cm', 'block_fold|standing_ham strap_ham|half_split|seated_fold'),
      M(17, 3, 's', 'seated_fold leg_lifts')],
    [M(15, 4, 'deg', 'strap_ham|half_split|standing_ham leg_swing_fb', EACH),
      M(13, 4, 'cm', 'seated_fold'),
      M(71, 4, 'cm', 'down_dog')],
    [M(11, 6, 'cm', 'block_fold|pyramid seated_fold'),
      M(12, 7, 'cm', 'pyramid')],
    [M(14, 8, 'cm', 'seated_fold stick_hinge|pyramid'),
      M(73, 8, 'cm', 'leg_swing_fb leg_lifts', EACH),
      M(72, 8, 's', 'leg_lifts seated_fold', { care: 'strength' })],
    [M(16, 10, 'deg', 'pyramid front_split', EACH)],
  ),
  part('outer',
    [M(35, 1, 'cm', 'figure_four', EACH),
      M(68, 2, 'yes', 'figure_four standing_ham', EACH),
      M(67, 2, 'yes', 'hip_9090', { care: 'strength' })],
    [M(30, 4, 'yes', 'hip_9090', EACH),
      M(31, 5, 'yes', 'hip_9090 hip_cars')],
    [M(26, 6, 'cm', 'block_pigeon|pigeon', { ...EACH, care: 'knee' })],
    [M(28, 8, 'cm', 'pigeon figure_four', { ...EACH, care: 'knee' })],
    [M(29, 9, 'cm', 'pigeon butterfly', { care: 'knee' })],
    [M(36, 10, 'cm', 'pigeon happy_baby', { ...EACH, care: 'back' })],
  ),
  part('inner',
    [M(27, 2, 's', 'butterfly seated_glute')],
    [M(24, 6, 'cm', 'butterfly adductor_stand', EACH),
      M(7, 6, 'cm', 'lateral_lunge_st cossack_hold', EACH)],
    [M(22, 7, 'cm', 'wide_fold pancake'),
      M(25, 7, 'cm', 'butterfly seated_glute'),
      M(23, 7, 'cm', 'frog')],
    [M(21, 9, 'cm', 'wide_fold pancake')],
    [M(20, 10, 'cm', 'frog adductor_stand middle_split')],
  ),
  part('ankles',
    [M(66, 3, 'yes', 'toe_spread', EACH),
      M(65, 3, 'yes', 'toe_lift', EACH),
      M(4, 3, 'cm', 'band_ankle|ankle_rock soleus', EACH)],
    [M(1, 4, 's', 'block_squat|deep_squat wall_calf'),
      M(9, 4, 's', 'ball_foot|toe_spread ankle_rock')],
    [M(2, 5, 's', '=deep_squat happy_baby'),
      M(5, 6, 'cm', 'stick_ohs soleus', { kit: 'stick' })],
    [M(3, 7, 'cm', 'soleus =deep_squat')],
    [M(6, 8, 'cm', '=deep_squat soleus', { ...EACH, care: 'strength' })],
  ),
];
export const JR_ALL = JR_PARTS.flatMap(p => p.levels.flat());
export const jrById = (id: number) => JR_ALL.find(m => m.id === id);
export const jrPart = (key: string) => JR_PARTS.find(p => p.key === key);
/** The level a milestone is on in its own body part, from 1. */
export const jrLevelOf = (m: Milestone) => jrPart(m.area)!.levels.findIndex(l => l.indexOf(m) >= 0) + 1;

/** Other ways to do a bodyweight stretch, with kit, besides those a milestone names. The card always shows them side by side. */
export const JR_ALTS: Record<string, string[]> = Object.fromEntries(Object.entries({
  wall_calf: 'slant_calf rocker_calf step_calf', soleus: 'slant_soleus', ankle_rock: 'band_ankle', toe_spread: 'spacer_toes ball_foot',
  deep_squat: 'slant_squat block_squat kb_squat', standing_ham: 'strap_ham chair_ham bars_ham', seated_fold: 'slant_fold block_fold bolster_fold', pyramid: 'half_split block_fold slant_fold',
  butterfly: 'bolster_butterfly', pigeon: 'block_pigeon bolster_pigeon', figure_four: 'chair_figure', seated_glute: 'chair_figure', seated_twist: 'chair_twist', spinal_twist: 'chair_twist',
  pancake: 'machine_split', wide_fold: 'machine_split', frog: 'machine_split', middle_split: 'slider_side machine_split', front_split: 'block_split slider_split', couch: 'chair_couch',
  wall_lat: 'stick_lat chair_shoulder bench_prayer bars_shoulder', puppy: 'wheel_puppy chair_shoulder bench_prayer', open_book: 'roll_thoracic', doorway_chest: 'roller_chest block_chest bolster_chest bench_pec',
  oh_triceps: 'strap_triceps', side_bend: 'stick_sidebend', sphinx: 'ball_backbend', camel: 'wheel_backbend ball_backbend', full_bridge: 'bars_bridge wheel_backbend ball_backbend',
}).map(([k, l]) => [k, l.split(' ')]));

/** Stretches done one side at a time: a routine gives them a set for each side. */
export const SX_SIDES = new Set(('wall_pec cross_body sleeper thread_needle oh_triceps strap_triceps open_book upper_trap levator neck_side wall_biceps wrist_flexor wrist_extensor '
  + 'standing_quad side_quad kneel_hipflex couch lizard standing_ham strap_ham front_split pigeon figure_four seated_glute worlds_greatest wall_calf soleus ankle_rock side_bend '
  + 'spinal_twist seated_twist leg_swing_fb leg_swing_side hip_cars shoulder_cars low_lunge triangle pyramid eagle_arms lateral_lunge_st adductor_stand cossack_hold ball_foot '
  + 'band_ankle ankle_circles half_split block_split block_pigeon toe_lift toe_spread step_calf rocker_calf bolster_pigeon chair_ham chair_figure chair_twist chair_couch bars_ham slider_split spacer_toes').split(' '));
/** Hard positions held for a short time, more often rather than for longer. */
export const SX_SHORT = new Set(['full_bridge', 'camel', 'passive_hang', 'shoulder_ext', 'stick_ohs', 'cossack_hold', 'bars_bridge']);
/** The part of the body each held stretch works on. Stretches for one part share its minutes, because the studies
 *  count time per muscle, not per stretch. Counted movements aren't here: they are practice, not time under stretch. */
const PARTS = {
  neck: 'levator upper_trap neck_side', side: 'side_bend', front: 'standing_quad side_quad kneel_hipflex couch low_lunge lizard chair_couch',
  outer: 'figure_four seated_glute pigeon block_pigeon happy_baby bolster_pigeon chair_figure', inner: 'butterfly adductor_stand frog wide_fold pancake lateral_lunge_st cossack_hold middle_split bolster_butterfly slider_side machine_split',
  hams: 'standing_ham strap_ham half_split seated_fold block_fold pyramid down_dog slant_fold bolster_fold chair_ham bars_ham', split: 'front_split block_split slider_split', calves: 'soleus wall_calf slant_calf slant_soleus rocker_calf step_calf',
  squat: 'deep_squat block_squat stick_ohs slant_squat kb_squat', foot: 'ball_foot', lowback: 'knees_chest', twist: 'seated_twist spinal_twist chair_twist', bridge: 'sphinx cobra camel full_bridge wheel_backbend ball_backbend bars_bridge',
  lats: 'wall_lat stick_lat puppy roll_thoracic chair_shoulder bench_prayer bars_shoulder wheel_puppy', chest: 'behind_clasp shoulder_ext doorway_chest block_chest roller_chest bolster_chest bench_pec', triceps: 'oh_triceps strap_triceps',
  rear: 'sleeper eagle_arms', palm: 'wrist_flexor kneel_wrist', backhand: 'wrist_extensor reverse_prayer', hang: 'passive_hang',
};
export const SX_PART: Record<string, string> = Object.fromEntries(Object.entries(PARTS).flatMap(([p, l]) => l.split(' ').map(k => [k, p])));
/** Minutes of holding a week for each part of the body, on each side, by how hard the milestone is. 5 is about the least that reliably works (Thomas
 *  2018); past about 10 the studies find little more (Ingram 2025). See the method text 'meth.jr.b'. */
export const JR_WEEKLY = [5, 5, 10, 10, 10, 10, 10, 10, 10, 10], WEEKLY_LEAST = 5;
/** Weeks a level takes someone who starts stiff and keeps to the full routine: from, to, by how hard its hardest milestone is. 1 to 3 lean on studies
 *  of 4 to 12 weeks, 4 to 8 stretch those further, and 9 and 10 are coaches' experience: nobody has measured them. */
export const JR_WEEKS: [number, number][] = [[3, 6], [4, 8], [6, 12], [8, 16], [8, 16], [12, 26], [12, 26], [16, 39], [26, 52], [52, 104]];
