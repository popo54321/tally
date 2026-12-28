// The stretching journey: 73 things to be able to do, sorted into ten levels from easiest to hardest, and the
// stretches that get you to each one. The words are in i18n ('jr.m.<id>' what to do, 'jr.c.<id>' what counts).
// Ids are the numbers of the first list (plans/mobility-coach.md) and never change: saved results point at them.

/** Body areas, in the order a routine goes through them. */
export const JR_AREAS = ['ankles', 'legs', 'hips', 'back', 'shoulders', 'neck', 'wrists'] as const;
export type JrArea = typeof JR_AREAS[number];
/** How far away you are is measured in: centimetres to go, seconds held, degrees reached, or only yes and no. */
export type JrUnit = 'cm' | 's' | 'deg' | 'yes';
export interface Milestone {
  id: number; area: JrArea; unit: JrUnit;
  /** Measured on each side. */
  each?: true;
  /** One entry for each stretch it needs. 'a|b|c': the first one the person has the kit for. */
  sx: string[];
  /** Kit the check itself needs. 'a|b': either will do. */
  kit?: string;
  /** A warning shown with it. */
  care?: 'neck' | 'knee' | 'back' | 'shoulder' | 'strength';
}
const M = (id: number, area: JrArea, unit: JrUnit, sx: string, more: Partial<Milestone> = {}): Milestone => ({ id, area, unit, sx: sx.split(' '), ...more });
const EACH = { each: true } as const;

/** Ten levels, easiest first. Within a level the order is easiest first too. */
export const JR_LEVELS: Milestone[][] = [
  [ // 1: what most people can do, or nearly
    M(60, 'neck', 'cm', 'neck_rotation levator', { ...EACH, care: 'neck' }),
    M(59, 'neck', 'cm', 'neck_circles upper_trap', { care: 'neck' }),
    M(61, 'neck', 'cm', 'neck_side', { ...EACH, care: 'neck' }),
    M(56, 'back', 'cm', 'stick_sidebend|side_bend', EACH),
    M(57, 'back', 'yes', 'cat_cow knees_chest'),
    M(34, 'legs', 'cm', 'standing_quad', EACH),
    M(35, 'hips', 'cm', 'figure_four', EACH),
    M(62, 'wrists', 'cm', 'wrist_flexor'),
  ],
  [ // 2: everyday life
    M(68, 'hips', 'yes', 'figure_four standing_ham', EACH),
    M(69, 'shoulders', 'yes', 'oh_triceps behind_clasp', EACH),
    M(54, 'back', 'deg', 'seated_twist open_book', EACH),
    M(8, 'legs', 'cm', 'side_quad ankle_circles', { care: 'knee' }),
    M(27, 'hips', 's', 'butterfly seated_glute'),
    M(63, 'wrists', 'cm', 'wrist_extensor wrist_circles'),
    M(67, 'hips', 'yes', 'hip_9090', { care: 'strength' }),
  ],
  [ // 3: first reaches
    M(10, 'legs', 'cm', 'block_fold|standing_ham strap_ham|half_split|seated_fold'),
    M(4, 'ankles', 'cm', 'band_ankle|ankle_rock soleus', EACH),
    M(17, 'legs', 's', 'seated_fold leg_lifts'),
    M(32, 'hips', 'cm', 'kneel_hipflex', EACH),
    M(53, 'back', 'cm', 'sphinx cobra', { care: 'back' }),
    M(39, 'shoulders', 'cm', 'behind_clasp shoulder_ext'),
    M(66, 'ankles', 'yes', 'toe_spread', EACH),
    M(65, 'ankles', 'yes', 'toe_lift', EACH),
  ],
  [ // 4: the deep squat
    M(1, 'ankles', 's', 'block_squat|deep_squat wall_calf'),
    M(13, 'legs', 'cm', 'seated_fold'),
    M(15, 'legs', 'deg', 'strap_ham|half_split|standing_ham leg_swing_fb', EACH),
    M(30, 'hips', 'yes', 'hip_9090', EACH),
    M(41, 'shoulders', 'cm', 'wall_lat wall_angels'),
    M(55, 'back', 'cm', 'open_book spinal_twist', EACH),
    M(71, 'legs', 'cm', 'down_dog'),
    M(9, 'ankles', 's', 'ball_foot|toe_spread ankle_rock'),
  ],
  [ // 5: hold it for longer
    M(2, 'ankles', 's', 'deep_squat happy_baby'),
    M(31, 'hips', 'yes', 'hip_9090 hip_cars'),
    M(33, 'hips', 's', 'couch', { ...EACH, care: 'knee' }),
    M(42, 'shoulders', 'cm', 'wall_angels roller_chest|block_chest|doorway_chest'),
    M(37, 'shoulders', 'cm', 'strap_triceps|oh_triceps', EACH),
    M(64, 'wrists', 'cm', 'kneel_wrist'),
    M(44, 'shoulders', 's', 'passive_hang', { kit: 'pullup_bar', care: 'strength' }),
    M(70, 'hips', 'cm', 'worlds_greatest lizard', EACH),
  ],
  [ // 6: open hips and shoulders
    M(11, 'legs', 'cm', 'block_fold|pyramid seated_fold'),
    M(24, 'hips', 'cm', 'butterfly adductor_stand', EACH),
    M(47, 'shoulders', 'cm', 'eagle_arms', EACH),
    M(43, 'shoulders', 'cm', 'stick_dislocate', { kit: 'stick', care: 'shoulder' }),
    M(5, 'ankles', 'cm', 'stick_ohs soleus', { kit: 'stick' }),
    M(26, 'hips', 'cm', 'block_pigeon|pigeon', { ...EACH, care: 'knee' }),
    M(48, 'back', 'cm', 'puppy roll_thoracic|open_book'),
    M(7, 'legs', 'cm', 'lateral_lunge_st cossack_hold', EACH),
  ],
  [ // 7: backbends and wide legs
    M(52, 'back', 'cm', 'camel kneel_hipflex', { care: 'back' }),
    M(22, 'hips', 'cm', 'wide_fold pancake'),
    M(40, 'wrists', 'cm', 'reverse_prayer wrist_flexor'),
    M(45, 'shoulders', 'cm', 'puppy stick_lat|wall_lat', { kit: 'stick' }),
    M(25, 'hips', 'cm', 'butterfly seated_glute'),
    M(3, 'ankles', 'cm', 'soleus deep_squat'),
    M(12, 'legs', 'cm', 'pyramid'),
    M(23, 'hips', 'cm', 'frog'),
  ],
  [ // 8: flat folds and the bridge
    M(14, 'legs', 'cm', 'seated_fold stick_hinge|pyramid'),
    M(58, 'back', 'cm', 'knees_chest seated_fold', { care: 'neck' }),
    M(28, 'hips', 'cm', 'pigeon figure_four', { ...EACH, care: 'knee' }),
    M(38, 'shoulders', 'cm', 'strap_triceps|oh_triceps sleeper', EACH),
    M(73, 'legs', 'cm', 'leg_swing_fb leg_lifts', EACH),
    M(49, 'back', 'cm', 'full_bridge camel puppy', { care: 'back' }),
    M(72, 'legs', 's', 'leg_lifts seated_fold', { care: 'strength' }),
    M(6, 'ankles', 'cm', 'deep_squat soleus', { ...EACH, care: 'strength' }),
  ],
  [ // 9: front splits and the pancake
    M(18, 'hips', 'cm', 'low_lunge couch half_split|pyramid block_split|front_split'),
    M(19, 'hips', 'cm', 'low_lunge couch half_split|pyramid block_split|front_split'),
    M(21, 'hips', 'cm', 'wide_fold pancake'),
    M(29, 'hips', 'cm', 'pigeon butterfly', { care: 'knee' }),
    M(50, 'back', 'cm', 'full_bridge roll_thoracic|puppy', { care: 'back' }),
    M(46, 'shoulders', 's', 'shoulder_ext', { kit: 'pullup_bar|rings', care: 'shoulder' }),
  ],
  [ // 10: the hardest
    M(20, 'hips', 'cm', 'frog adductor_stand middle_split'),
    M(16, 'legs', 'deg', 'pyramid front_split', EACH),
    M(51, 'back', 'cm', 'full_bridge camel', { care: 'back' }),
    M(36, 'hips', 'cm', 'pigeon happy_baby', { ...EACH, care: 'back' }),
  ],
];
export const JR_ALL = JR_LEVELS.flat();
export const jrById = (id: number) => JR_ALL.find(m => m.id === id);
/** The level a milestone is in, from 1. */
export const jrLevelOf = (id: number) => JR_LEVELS.findIndex(l => l.some(m => m.id === id)) + 1;

/** Stretches done one side at a time: a routine gives them a set for each side. */
export const SX_SIDES = new Set(('wall_pec cross_body sleeper thread_needle oh_triceps strap_triceps open_book upper_trap levator neck_side wall_biceps wrist_flexor wrist_extensor '
  + 'standing_quad side_quad kneel_hipflex couch lizard standing_ham strap_ham front_split pigeon figure_four seated_glute worlds_greatest wall_calf soleus ankle_rock side_bend '
  + 'spinal_twist seated_twist leg_swing_fb leg_swing_side hip_cars shoulder_cars low_lunge triangle pyramid eagle_arms lateral_lunge_st adductor_stand cossack_hold ball_foot '
  + 'band_ankle ankle_circles half_split block_split block_pigeon toe_lift toe_spread').split(' '));
/** Hard positions held for a short time, more often rather than for longer. */
export const SX_SHORT = new Set(['full_bridge', 'camel', 'passive_hang', 'shoulder_ext', 'stick_ohs', 'cossack_hold']);
/** The part of the body each held stretch works on. Stretches for one part share its minutes, because the studies
 *  count time per muscle, not per stretch. Counted movements aren't here: they are practice, not time under stretch. */
const PARTS = {
  neck: 'levator upper_trap neck_side', side: 'side_bend', front: 'standing_quad side_quad kneel_hipflex couch low_lunge lizard',
  outer: 'figure_four seated_glute pigeon block_pigeon happy_baby', inner: 'butterfly adductor_stand frog wide_fold pancake lateral_lunge_st cossack_hold middle_split',
  hams: 'standing_ham strap_ham half_split seated_fold block_fold pyramid down_dog', split: 'front_split block_split', calves: 'soleus wall_calf',
  squat: 'deep_squat block_squat stick_ohs', foot: 'ball_foot', lowback: 'knees_chest', twist: 'seated_twist spinal_twist', bridge: 'sphinx cobra camel full_bridge',
  lats: 'wall_lat stick_lat puppy roll_thoracic', chest: 'behind_clasp shoulder_ext doorway_chest block_chest roller_chest', triceps: 'oh_triceps strap_triceps',
  rear: 'sleeper eagle_arms', palm: 'wrist_flexor kneel_wrist', backhand: 'wrist_extensor reverse_prayer', hang: 'passive_hang',
};
export const SX_PART: Record<string, string> = Object.fromEntries(Object.entries(PARTS).flatMap(([p, l]) => l.split(' ').map(k => [k, p])));
/** Minutes of holding a week for each part of the body, on each side. 5 is about the least that reliably works (Thomas
 *  2018); past about 10 the studies find little more (Ingram 2025). See the method text 'meth.jr.b'. */
export const JR_WEEKLY = [5, 5, 10, 10, 10, 10, 10, 10, 10, 10], WEEKLY_LEAST = 5;
/** Weeks a level takes someone who starts stiff and keeps to the full routine: from, to. Levels 1 to 3 lean on studies
 *  of 4 to 12 weeks, 4 to 8 stretch those further, and 9 and 10 are coaches' experience: nobody has measured them. */
export const JR_WEEKS: [number, number][] = [[3, 6], [4, 8], [6, 12], [8, 16], [8, 16], [12, 26], [12, 26], [16, 39], [26, 52], [52, 104]];
