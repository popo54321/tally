# Job 2: the mobility coach

**Asked for by Po, 28 December 2026.** "I want the coaching capability to go into stretching too and mobility." List the common mobility milestones ("Give me as much list as you can, and then I will review over it"). For each one a person can't do yet, the coach shows "how far away you are and what you should do about it". Po calls it "the mobility guide to help you slowly increase your mobility on your body."

**Where it stands:** built in 11.0 as the Stretching Journey, on the Guide page. Po, 28 December 2026: "Build this new redesign and add in the streaching journey to it too." And: "routine will build using only equipment the user have automatically."

## How it works (Po's decision, 28 December 2026)

- You tick the mobility you want to unlock. Tally then makes a routine "for you to do every day" to get there.
- It uses what is already built: "the routine system that we already built and the stretching system that we already built."
- **The routine is a new one, made by the coach.** It is not put together from routines the person already has. It is saved in Tally's routine system, so it shows up, runs and can be edited like any other. Po: "not built from my existing routine. Building this to integrate with Tally already have routine system."
- "The more mobility you add, the longer the routine become."
- When it gets long, it can be split into two or three routines that alternate: "this day is leg mobility, this day is back mobility, like every other day or something like that."

**What that means for building.** Routines in Tally sit on weekdays today. A split can use that as it is, for example legs on Monday, Wednesday and Friday, and back and shoulders on Tuesday, Thursday and Saturday. A strict "every other day" that ignores weekdays would be a new kind of schedule.

A stretch that helps two goals should appear once, not twice. Suggested, not decided: offer the split when a day passes about 15 minutes, and group it by legs and hips, back, and shoulders and arms.

## What a person would see

These steps are a suggestion around Po's decision above.

1. **Try it.** Pick a check, such as "touch your toes". A picture and one line show what counts.
2. **Say how it went:** "I can", "Not yet", or "Not sure".
3. **Not yet? Measure the gap**, such as fingertips 12 cm from the floor. Where the sides can differ, measure both.
4. **Get a short plan:** two or three stretches with times go into your daily mobility routine. Adding another goal makes it longer, or splits it across days.
5. **Test again** every two weeks or so. The gap goes on a line, and the coach keeps the plan or changes it.
6. **Done** stays marked, with the date. It can be checked again later.

The coach gives a range of time and never promises a date. Bone shape means some people will never do a full side split or a very deep squat, and Tally should say so plainly.

## The list: 73 milestones in ten levels

Po, 28 December 2026: "Rightnow I see it as just 73 list. Make it a level start from easiest to hardest and estimate how each routine to unlock that level going to take per day too." The numbers are those of the first list, which had no order.

The minutes are for someone who can do none of the level yet and has no kit. They come from `src/core/journey.ts`: each part of the body gets 5 minutes of holding a week on each side (levels 1 and 2) or 10 (level 3 up), over six days, plus 10 seconds to get into place each time. The weeks and months are for someone who starts stiff and does the full routine most days; see "How long a level takes". "Or" means the first one the person has the kit for.

### Level 1: Loosen up

**15 minutes a day**. About 3 to 6 weeks. Neck, back, hips and wrists. Most people can do some of these already.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 60 | Turn your head until your chin is nearly over your shoulder | Neck rotations; Levator scapulae stretch |  |
| 59 | Touch your chin to your chest, mouth closed | Neck half circles; Upper trap neck stretch |  |
| 61 | Tip your ear halfway to your shoulder | Neck side stretch |  |
| 56 | Bend sideways and reach your knee | Stick side bend or Standing side bend |  |
| 57 | Roll down with your back rounding evenly | Cat-cow; Knees-to-chest |  |
| 34 | Pull your heel to your bottom, standing on one leg | Standing quad stretch |  |
| 35 | Lie down and rest your ankle on the other knee | Lying figure-four stretch |  |
| 62 | Press your palms together with your forearms level | Wrist flexor stretch |  |

### Level 2: Everyday life

**19 minutes a day**. About 4 to 8 weeks. Shoes on, sitting on the floor, reaching your own back.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 68 | Put on a sock and tie a shoe standing on one leg | Lying figure-four stretch; Standing hamstring stretch |  |
| 69 | Reach the middle of your own back | Overhead triceps stretch; Behind-the-back hand clasp |  |
| 54 | Sit and twist to look behind you | Seated spinal twist; Open book rotation |  |
| 8 | Sit back on your heels, tops of your feet flat | Side-lying quad stretch; Ankle circles |  |
| 27 | Sit cross-legged with a straight back for 5 minutes | Butterfly stretch; Seated glute stretch |  |
| 63 | Press the backs of your hands together, forearms level | Wrist extensor stretch; Wrist circles |  |
| 67 | Sit down on the floor and stand up without using your hands | 90/90 hip switch |  |

### Level 3: First reaches

**21 minutes a day**, or 11 and 10 minutes on alternate days at about half the dose. About 6 to 12 weeks. Your toes, your ankles and an easy backbend.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 10 | Touch your toes, knees straight | Forward fold to a block or Standing hamstring stretch; Lying strap hamstring stretch or Half split, hands on blocks or Seated forward fold |  |
| 4 | Knee to wall with your foot 10 cm away | Banded ankle mobilisation or Kneeling ankle rock; Bent-knee soleus stretch |  |
| 17 | Sit with straight legs and an upright back, no hands | Seated forward fold; Seated straight-leg lifts |  |
| 32 | Hug one knee while the other thigh stays down | Kneeling hip flexor stretch |  |
| 53 | Push up into a cobra with straight arms | Sphinx pose; Cobra stretch |  |
| 39 | Clasp your hands behind you and lift | Behind-the-back hand clasp; Seated shoulder extension |  |
| 66 | Spread your toes so none of them touch | Toe spreads |  |
| 65 | Lift your big toe alone, then the other four alone | Big toe and small toe lifts |  |

### Level 4: Down to the floor

**23 minutes a day**, or 12 and 11 minutes on alternate days at about half the dose. About 2 to 4 months. The deep squat, and sitting low without your hands.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 1 | Deep squat with your heels down for 30 seconds | Deep squat, heels on blocks or Deep squat hold; Wall calf stretch |  |
| 13 | Sit with straight legs and reach past your toes | Seated forward fold |  |
| 15 | Lie down and raise one straight leg to 90° | Lying strap hamstring stretch or Half split, hands on blocks or Standing hamstring stretch; Leg swings, front to back |  |
| 30 | Sit in 90/90 without your hands | 90/90 hip switch |  |
| 41 | Raise straight arms until your thumbs touch the wall behind you | Wall lat stretch; Wall angels |  |
| 55 | Open book: top shoulder to the floor | Open book rotation; Lying spinal twist |  |
| 71 | Downward dog with straight legs and heels down | Downward dog |  |
| 9 | Kneel with your toes tucked under for 60 seconds | Massage ball foot roll or Toe spreads; Kneeling ankle rock |  |

### Level 5: Hold it longer

**20 minutes a day**, or 9 and 11 minutes on alternate days at about half the dose. About 2 to 4 months. Longer holds, and shoulders that open all the way.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 2 | Deep squat with your heels down for 5 minutes | Deep squat hold; Happy baby |  |
| 31 | Switch 90/90 from side to side without your hands | 90/90 hip switch; Hip CARs |  |
| 33 | Couch stretch with your body upright for 60 seconds | Couch stretch |  |
| 42 | Wall angels, arms and lower back on the wall all the way | Wall angels; Foam roller chest opener or Chest opener over a block or Doorway chest stretch |  |
| 37 | Clasp your hands behind your back, one over and one under | Strap triceps stretch or Overhead triceps stretch |  |
| 64 | Hands and knees, lean your shoulders past your fingers | Kneeling wrist stretch |  |
| 44 | Hang from a bar for 60 seconds | Passive hang | pull-up bar |
| 70 | Lunge and put your elbow on the floor beside your front foot | World’s greatest stretch; Lizard pose |  |

### Level 6: Open hips and shoulders

**19 minutes a day**, or 8 and 11 minutes on alternate days at about half the dose. About 3 to 6 months. Palms to the floor, butterfly, pigeon and the overhead squat.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 11 | Palms flat on the floor, knees straight | Forward fold to a block or Pyramid pose; Seated forward fold |  |
| 24 | Butterfly: soles together, knees to the floor | Butterfly stretch; Standing adductor stretch |  |
| 47 | Eagle arms with the palms touching | Eagle arms |  |
| 43 | Pass a stick over your head from front to back, arms straight | Stick shoulder dislocates | stick or broomstick |
| 5 | Squat with a stick held overhead | Stick overhead squat hold; Bent-knee soleus stretch | stick or broomstick |
| 26 | Pigeon with the front shin square and both hips down | Pigeon pose, hip on a block or Pigeon pose |  |
| 48 | Puppy pose with your chest on the floor | Puppy pose; Foam roller thoracic extension or Open book rotation |  |
| 7 | Side squat to the bottom, other leg straight | Lateral lunge stretch; Cossack squat hold |  |

### Level 7: Bend back

**29 minutes a day**, or 16 and 13 minutes on alternate days at about half the dose. About 3 to 6 months. The camel, wide legs and the frog.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 52 | Camel: hands on your heels | Camel pose; Kneeling hip flexor stretch |  |
| 22 | Sit with legs wide and put your elbows on the floor | Wide-leg forward fold; Pancake stretch |  |
| 40 | Reverse prayer: palms together behind your back | Reverse prayer; Wrist flexor stretch |  |
| 45 | Lie face down and lift a stick overhead, arms straight | Puppy pose; Kneeling stick lat stretch or Wall lat stretch | stick or broomstick |
| 25 | Butterfly, then fold until your head reaches your feet | Butterfly stretch; Seated glute stretch |  |
| 3 | Deep squat with your feet together | Bent-knee soleus stretch; Deep squat hold |  |
| 12 | Fold until your chest touches your thighs, standing | Pyramid pose |  |
| 23 | Frog: hips to the floor, knees wide | Frog stretch |  |

### Level 8: Fold flat

**30 minutes a day**, or 16 and 15 minutes on alternate days at about half the dose. About 4 to 9 months. Flat folds, half lotus and the full bridge.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 14 | Sit and fold flat, chest on your legs | Seated forward fold; Stick hip hinge drill or Pyramid pose |  |
| 58 | Plough: feet over to the floor behind you | Knees-to-chest; Seated forward fold |  |
| 28 | Half lotus | Pigeon pose; Lying figure-four stretch |  |
| 38 | Clasp behind your back and hold the wrist | Strap triceps stretch or Overhead triceps stretch; Sleeper stretch |  |
| 73 | Kick a straight leg to head height | Leg swings, front to back; Seated straight-leg lifts |  |
| 49 | Full bridge with straight arms | Full bridge; Camel pose; Puppy pose |  |
| 72 | L-sit: hold yourself up with your legs straight in front | Seated straight-leg lifts; Seated forward fold |  |
| 6 | Squat to the bottom on one leg and stand up again | Deep squat hold; Bent-knee soleus stretch |  |

### Level 9: Front splits

**22 minutes a day**, or 12 and 10 minutes on alternate days at about half the dose. About 6 to 12 months. Both front splits, the pancake and full lotus.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 18 | Front split, left leg forward | Low lunge; Couch stretch; Half split, hands on blocks or Pyramid pose; Front split, hands on blocks or Front split |  |
| 19 | Front split, right leg forward | Low lunge; Couch stretch; Half split, hands on blocks or Pyramid pose; Front split, hands on blocks or Front split |  |
| 21 | Pancake: legs wide, chest on the floor | Wide-leg forward fold; Pancake stretch |  |
| 29 | Full lotus | Pigeon pose; Butterfly stretch |  |
| 50 | Bridge with your shoulders over your hands | Full bridge; Foam roller thoracic extension or Puppy pose |  |
| 46 | Hang from a bar with your hands behind you | Seated shoulder extension | pull-up bar or gymnastic rings |

### Level 10: The hardest ones

**17 minutes a day**, or 9 and 8 minutes on alternate days at about half the dose. About 1 to 2 years. Side split, standing split and dropping back into a bridge. Bones, not effort, stop some people here.

| No. | Can you do this? | Stretches | Kit |
|---|---|---|---|
| 20 | Side split | Frog stretch; Standing adductor stretch; Middle split |  |
| 16 | Standing split: hands on the floor, one leg straight up | Pyramid pose; Front split |  |
| 51 | Stand and drop back into a bridge | Full bridge; Camel pose |  |
| 36 | Put your foot behind your head | Pigeon pose; Happy baby |  |

## What the sources say

- Coaches name much the same core: toe touch or pike, pancake, front split, side split, bridge, shoulders overhead and behind, deep squat ([Tom Merrick](https://tom-merrick-sbc2.squarespace.com/blog/how-flexible-are-you), [Antranik](https://antranik.org/splits/)). There is no one standard list.
- Knee to wall (4): 10 cm is the usual pass mark ([Pabau](https://pabau.com/blog/knee-to-wall-test/)). Another source says 12.5 cm ([Physiotutors](https://www.physiotutors.com/wiki/weight-bearing-lunge-test)).
- A 2024 review (Ingram and colleagues, Sports Medicine) found no extra gain past about 4 minutes in one session or 10 minutes in a week, for each muscle group ([PubMed 39614059](https://pubmed.ncbi.nlm.nih.gov/39614059/)). Read from the published paper for 11.0.
- The American College of Sports Medicine: hold 10 to 30 seconds, two or three times a week at least, daily is better ([American Heart Association](https://www.heart.org/en/news/2024/08/07/how-much-and-how-often-should-people-stretch)).
- How far the hips open depends on the shape of the socket, which varies a lot between people ([Yin Yoga](https://yinyoga.com/your-body-your-yoga-part-4a)).

The points on coaches and the knee-to-wall test were read as search summaries only. Most pass marks have no published source and are the AI's judgement. The safety advice is general: warm up, no pain, and ask a doctor first with pregnancy, injury, neck or back trouble, or very bendy joints.

## How long a level takes

Po, 28 December 2026: "do you really think just 10 minute of stretching everyday will really take stiff person past each level? And how long the estimate will be. I want realistic help". The answer for most levels was no, and 11.1 changed the doses.

- **How much:** at least 5 minutes a week for each muscle, on 5 or more days ([Thomas 2018](https://pubmed.ncbi.nlm.nih.gov/29506306/), read as a summary). Little more past 10 minutes a week (Ingram, above). But a bigger review found no link between time spent and gain ([Konrad 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10980866)), and says its results may not hold for extreme flexibility.
- **How fast:** 8 weeks at three sessions a week added 6 cm to the seated reach, in a study of 18 ([Andersen 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11212372/)). Six weeks of 2 minutes once a week added 4 cm to the standing reach ([2026 trial](https://www.mdpi.com/2077-0383/15/15/5783)). Calf stretching adds only 2 to 3 degrees at the ankle ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC2465055)).
- **The splits:** no study was found that follows stiff adults to a split. Two coaching sites say 6 to 12 months for a beginner's front split and 12 to 18 months or more, or never, for the side split ([one](https://getfitcraft.com/guides/how-to-do-the-splits), [two](https://theworkoutmag.com/learn/how-long-to-do-splits-flexibility-timeline)).
- **Stopping:** some of the gain goes within 2 to 6 weeks ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12638565)).
- **Lifting** improved flexibility about as much as stretching, in 7 mixed-quality studies (Alizadeh 2023).
- **The weeks for each level are the AI's estimate** from the points above. Levels 1 to 3 lean on studies, 4 to 8 stretch those further, 9 and 10 follow coaches. The person's own measurements beat all of them.

## How the open questions were settled

1. **Which ones stay?** All 73, sorted into levels (Po).
2. **Test first, or pick a goal?** Neither is forced. You start at level 1, tick what you can do, and can tick a whole level at once. A milestone from any other level can be added to the routine. (AI's choice.)
3. **Centimetres or pictures?** Centimetres, seconds or degrees, never required, with a line saying what counts. There are no drawings yet. (AI's choice.)
4. **Splitting a long routine:** over 15 minutes it is made as two, where that makes the days at least a quarter shorter. Each muscle then gets about 5 minutes a week, not 10, and the card says so, with the choice of all in one. (Follows Po's idea; the limit is the AI's.)
5. **Weekdays or strictly every other day?** Weekdays: Monday, Wednesday, Friday and Tuesday, Thursday, Saturday. (AI's choice.)
6. **Where does it live?** Guide, on its own Stretching tab. On the Workout page it made one tab over four screens long. (AI's choice.)

## Rules it follows

- The next level opens when every milestone is done, skipped, or needs kit the person hasn't ticked.
- Kit comes only from My Gym. Nothing ticked means no kit. A stretch the person has hidden is never used.
- The routine is an ordinary one in the Routines card. It updates by itself until the person changes what is in it. Then it is only updated when they ask.
- Results are saved under `tally:journey:v1` and travel with backups. A backup from before 11.0 leaves them as they are.

## Still open

- Drawings of each milestone.
- A physiotherapist hasn't checked the order, the doses, the weeks or the warnings.
