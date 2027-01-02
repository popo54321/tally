// Release notes, newest first. Shown once after an update ("What's new") and in full under
// Settings → Version & Updates → Update log. Add the new version at the top with every release.
export interface Release { v: string; date: string; notes: string[] }

export const CHANGELOG: Release[] = [
  { v: '11.4', date: '2027-01-02', notes: [
    'Copy for your AI to analyse is now at the top of This Week, in History, so it’s easier to find.',
  ] },
  { v: '11.3', date: '2027-01-02', notes: [
    'Copy for your AI to analyse has moved from Settings to History, under This Week. It still copies your whole log.',
  ] },
  { v: '11.2', date: '2026-12-28', notes: [
    'Pick how to do each stretch in the Stretching Journey. Wherever a stretch has a bodyweight version and one with kit, you see them side by side. Versions that need kit you don’t have are greyed out and say what they need.',
    'Add a level to your routine with one button, once you’ve picked its stretches. A new routine starts empty, so you build it from the body parts you care about.',
    'Choose which of your kit the routine uses, or just bodyweight. You can still pick a single stretch the other way.',
    'My Gym has nine more kinds of stretching kit: slant board, foot rocker, yoga wheel, bolster, sturdy chair, wall bars, floor sliders, leg stretching machine and toe spacers. There are 24 new stretches to go with your kit, one of them with a kettlebell, and you’ll find them in the Guide too.',
    'A routine the journey already made for you keeps its body parts.',
  ] },
  { v: '11.1', date: '2026-12-28', notes: [
    'Each body part now has its own levels in the Stretching Journey, so one tight part no longer holds up the rest. Your shoulders can be on level 4 while the backs of your legs are on level 1. What you’ve ticked is kept.',
    'Choose which body parts your routine works on. Each one adds about 4 or 5 minutes a day.',
    'The Stretching Journey now says how long each level takes, in weeks, months or years, for someone who starts stiff. It also says what to expect from stretching and what not to.',
    'The daily amounts were too low in most levels, and sharing a routine between alternate days halved them without saying so. Each muscle now gets 5 minutes a week on each side for the easiest milestones, and 10 for the rest. A shorter routine on alternate days is still there, with what it costs you.',
    'A routine the journey made for you gets the new amounts by itself. One you changed yourself is left alone.',
    'Type in how far away you are every two weeks and Tally works out the time left at your own pace. If you’ve gained nothing in 8 weeks, it says what to try.',
    'Finished milestones ask to be checked again after 60 days, because some flexibility goes within weeks of stopping.',
  ] },
  { v: '11.0', date: '2026-12-28', notes: [
    'A shorter layout. Each page is split into tabs, so the longest page on a phone goes from about eleven screens to three. The look is the same and nothing has been taken out.',
    'On a phone, the pages sit along the bottom and the week is one row. Tap a day to see its lifts, or Whole week for the full view. On a computer, things sit side by side in two columns.',
    'Long explanations fold under their titles. Long lists start short, with a button for the rest, and History shows 14 days at a time.',
    'New: the Stretching Journey (Guide → Stretching). 73 things to be able to do, from turning your head to the side split, in ten levels from easiest to hardest. Each level says how many minutes a day it takes.',
    'Tick what you can already do and Tally makes a daily stretch routine for the rest. It gets shorter as you tick more, moves on with you to the next level, and can be shared between alternate days. Change it yourself and it is left alone.',
    'The routine only uses kit you have ticked in My Gym. Untick something and its stretches are swapped for ones that don’t need it.',
    'My Gym has a Stretching kit group, now with yoga mat and yoga block. There are ten new stretches: seven with a block, two for the toes, and seated leg lifts.',
  ] },
  { v: '10.5', date: '2026-12-27', notes: [
    'Missed days now fill themselves. Once a day has passed with nothing logged, Tally puts in an estimate for calories, protein and weight, each only where you left it empty. Today, fasting days and breaks of over 60 days are left alone. The ≈ buttons still work, and the “Fill all” button is gone because it is no longer needed.',
    'Every ≈ number in your history now stays up to date, however old and however short the gap: when you open Tally, and each time you save, delete or change something. In 10.4 many of them never moved.',
    'The Window you choose (14, 28 or 91 days) now also decides how many days either side of a missed day are read. Change it and the ≈ days follow.',
    'Made for long trips: two weeks, a month or more with no scales and nothing logged. The days fill in, and move to match your weight once you weigh in at home. Your maintenance estimate now holds steady too. Before, it could go blank or jump by over 1,000 kcal in the first week back.',
    'If a day you logged looks wrong, say 20 kcal and not marked as fasting, Tally asks about it when you open it the next day. Correct it, turn it into an estimate, mark it as fasting, or keep it.',
    'Estimates now stand out in orange instead of slanted grey. Pick any colour in Settings → Appearance → Estimated numbers.',
    'Estimated weights no longer count as weigh-ins in your maintenance estimate, weight trend or weekly review. Numbers you typed yourself never change by themselves.',
  ] },
  { v: '10.4', date: '2026-12-27', notes: [
    'Missed several days in a row? Open any of them on the Body page and tap “Fill all”. Calories and protein go into every empty day of the gap at once, with Undo. Weight stays empty, and anything you logged yourself is kept.',
    'After a gap of 7 days or more, the ≈ numbers you saved now follow your new weigh-ins for 14 days, because the first weigh-ins after a trip are mostly water. After that they stay fixed. Numbers you typed never change, and Save entry tells you when ≈ days were updated.',
    'Fixed: in a gap that ran up to yesterday, each day could get a different estimate. All its days are now read together.',
  ] },
  { v: '10.3.3', date: '2026-12-26', notes: [
    'When Tally restarts, after a tapped timer alert for example, it opens on the page you were on and at the same spot, not on Body. After more than 2 hours away it opens on Body as usual.',
  ] },
  { v: '10.3.2', date: '2026-12-26', notes: [
    'Next-session targets now go set by set. Your weakest set is asked for one more rep and the others for at least what they did: after 6, 6, 3 the guide says 6, 6, 4. It used to say 4 on every set, which was less than you had just done.',
    'The same applies to holds, to sets below the bottom of the range, and when you build back up after a weight that was too heavy.',
    'Fixed: tapping the timer alert on Android could restart Tally and drop the sets still waiting in your workout. The form now comes back as you left it, with waiting sets and any reps you had typed, whenever the app restarts within 12 hours.',
    'Looking at another day, or changing a routine during a workout, no longer clears sets you had started either.',
  ] },
  { v: '10.3.1', date: '2026-12-17', notes: [
    'Fixed: the calorie estimate kept saying “window not full yet” for people who had logged for months. It only counted the window as full if you had weighed in on both its first and its last day, so logging food before your morning weigh-in, missing one weigh-in, or weighing weekly all set it off. It now counts as full once your weigh-ins go back to the start of the window.',
  ] },
  { v: '10.3', date: '2026-12-15', notes: [
    'Travel plans (Routines → Travel): pick the dates you are away and the easier routines to do then. Between those dates they replace your usual week in the log; your usual routines are left as they are and come back by themselves the day after.',
    'While a trip runs, the Workout card says so, and changes to a day’s routines go to the trip, not your usual week.',
  ] },
  { v: '10.2.2', date: '2026-12-15', notes: [
    'Fixed: after setting which week of a deload cycle you are in, a movement could come back as “first session” at 0 kg, or not go up when it should. The week before your cycle began was wrongly treated as a deload week and left out. Earlier training now always counts.',
    'Each past session is judged by the routine it was done in, so one routine’s deload week no longer hides another routine’s sessions.',
  ] },
  { v: '10.2.1', date: '2026-12-13', notes: [
    'The ≈ button on Protein now puts in your usual daily protein from the days you logged around it. It no longer scales up with a big eating day, which is mostly extra carbs and fat.',
  ] },
  { v: '10.2', date: '2026-12-13', notes: [
    'Missed days are filled one box at a time now, and only when you ask: on the Body page, an empty Weight, Energy or Protein box has a ≈ button beside it. Tap it and Tally puts in an estimate for that day from your logs around it, then save as usual.',
    'Energy is read from your weight either side and what you usually eat, so a day in the middle of a trip reads the whole trip. Protein follows your own share of calories from protein, and weight is drawn between your weigh-ins.',
    'Numbers filled in this way show in grey with ≈ in History and never count as real logs. Nothing is filled in by itself any more.',
  ] },
  { v: '10.1', date: '2026-12-13', notes: [
    'Missed days now fill themselves: any day with no food logged, or a 0 that is not a fast day, gets an estimate from your weight either side and what you usually eat. No card to fill in.',
    'A day with food but no protein gets protein from your usual share, and History shows weight drawn between your weigh-ins. Every estimate is grey with ≈, and anything you log replaces it.',
    'Today is left alone while you are still logging it, and a break of more than 60 days is not filled.',
  ] },
  { v: '10.0', date: '2026-12-13', notes: [
    'Missed days: on the Body page, Fill missed days estimates food and protein for days you could not log (a trip, a busy week, a big event), from your weight before and after and what you usually eat. Estimates show in grey with ≈ and keep sharpening for two weeks as you log again. Anything you log yourself always wins.',
    'Routines can use a progression method: the usual reps-then-weight, linear (same reps, weight up each time), weekly waves (fewer reps, more weight each week) or undulating (heavy, medium and light days).',
    'Deload weeks: a routine can run for a set number of weeks, then a lighter week (about 10% lighter, half the sets), then start again. The Workout Sets card shows which week you are in, and you can set it if you are already part-way through.',
  ] },
  { v: '9.9', date: '2026-11-24', notes: [
    'Above Save entry on the Workout Sets card: how much you have lifted today, adding up as you type each set, with something it weighs about as much as (a hippo, a few small cars…).',
    'The message after Save entry says it too.',
  ] },
  { v: '9.8.1', date: '2026-11-15', notes: ['A test release for updating the app files without an install. Nothing else changed.'] },
  { v: '9.8', date: '2026-11-15', notes: [
    'Android: most updates now just replace the app’s files: no install, so Samsung’s Auto Blocker can stay on. Every download is checked against the same key that signs the app, and if a new version ever fails to start, Tally goes back to the one it had.',
    'Only an update that changes the Android app itself still needs Android’s installer, and Tally says so.',
    'After an update, Tally shows what is new, once.',
    'Settings → Version & Updates → Update log lists every version, back to the first release.',
  ] },
  { v: '9.7.3', date: '2026-11-15', notes: ['A test release for updating from inside the app. Nothing else changed.'] },
  { v: '9.7.2', date: '2026-11-15', notes: [
    'Android: updates open Android’s standard install screen instead of the earlier method, which some phones stopped.',
    'If Android stops an install, Tally shows Android’s own reason.',
  ] },
  { v: '9.7.1', date: '2026-11-15', notes: ['A test release for updating from inside the app. Nothing else changed.'] },
  { v: '9.7', date: '2026-11-14', notes: [
    'The Android app checks for a new version once a day and updates itself when you tap Update. The daily check can be switched off.',
    'Your data is 100% offline: only the update check goes online, and it sends nothing about you.',
  ] },
  { v: '9.6', date: '2026-11-14', notes: [
    'A wording pass: no full stop after a version number, “1 day logged” instead of “1 days”, one apostrophe style, and every card title in the same style.',
  ] },
  { v: '9.5', date: '2026-11-14', notes: [
    'Stretch routines set their own hold time (or reps) and sets; cardio routines set minutes and sets. The day’s log uses them.',
  ] },
  { v: '9.4', date: '2026-11-14', notes: [
    'Routines replace weekday pins: named workout, stretch and cardio routines, put on the weekdays you choose, as many on one day as you like.',
    'Link movements into a superset: → goes to the next one, and the rest comes after the round.',
    'Your pins became routines by themselves; identical days share one.',
  ] },
  { v: '9.3', date: '2026-11-14', notes: [
    'Fold any card on the Body, Workout, Guide and My Gym pages.',
    'Plate calculator: plates on both sides, or all on one side.',
    'Apply one movement’s coaching to many movements at once.',
    'Coaching headroom: after a weight step that was too heavy, go back and build reps above the range before trying again.',
    '“Lifted today” under Strength Trend.',
    'With eight movements on the strength chart, tapping another swaps out the one trained longest ago.',
  ] },
  { v: '9.2', date: '2026-11-12', notes: ['A How to use tour for new users, and any time from Settings.'] },
  { v: '9.1', date: '2026-11-10', notes: [
    'A steadier maintenance estimate: odd days no longer throw it, it shows a ± range, and it leans on the formula from your profile while data is thin.',
  ] },
  { v: '9.0', date: '2026-11-10', notes: [
    'Tally rebuilt from the ground up, with the same screens and numbers.',
    'Copy this day to other weekdays, with Undo.',
    'Older days are packed into six-month bundles, so storage stays small.',
  ] },
  { v: '8.1', date: '2026-11-07', notes: ['Your target and what is left, under Energy and Protein.'] },
  { v: '8.0', date: '2026-11-04', notes: ['Plate calculator: which plates to load for a weight.'] },
  { v: '7.9', date: '2026-11-01', notes: [
    'A coloured dot for your calorie average: green near the target, yellow below it, red far over it or under the safe minimum.',
  ] },
  { v: '7.8', date: '2026-10-31', notes: ['Chart labels are readable on phones and follow the text size.'] },
  { v: '7.7', date: '2026-10-31', notes: ['Text size in Settings → Appearance, from 90% to 150%.'] },
  { v: '7.6', date: '2026-10-31', notes: ['Stretches and cardio with several sets tick off one set per tap.'] },
  { v: '7.5', date: '2026-10-31', notes: [
    'A Fasting day button logs 0 kcal and 0 g in one tap.',
    'The 7-day averages count an empty day as 0.',
  ] },
  { v: '7.4', date: '2026-10-31', notes: ['Stretches have sets.'] },
  { v: '7.3', date: '2026-10-31', notes: ['Charts open on 28 days. Press and drag on a chart to pick a day.'] },
  { v: '7.2', date: '2026-10-31', notes: ['The Android app is called Tally (it was Tally Pro). Updates keep your data.'] },
  { v: '7.1', date: '2026-10-31', notes: ['Tally is free and stays free: new wording for Support Tally.'] },
  { v: '7.0', date: '2026-10-31', notes: [
    'Trend charts reworked: 14, 28 and 91 days or All, details for any day, new Mobility and Cardio charts, and charts that fold.',
    '37 more stretches, 103 in all.',
    'Why cardio has no calorie counts: the calorie target already includes it.',
  ] },
  { v: '6.9', date: '2026-10-30', notes: ['You don’t have to log perfectly: the estimate needs consistent logging, not exact logging.'] },
  { v: '6.8', date: '2026-10-30', notes: [
    'Welcome to Tally on first launch, also kept in About Tally.',
    'The weekly review respects your own calorie target.',
  ] },
  { v: '6.7', date: '2026-10-30', notes: ['A Version & Updates card in Settings.'] },
  { v: '6.6', date: '2026-10-30', notes: ['Clearer wording: maintenance is an estimate, not a measurement. Copy for your AI to analyse.'] },
  { v: '6.5', date: '2026-10-29', notes: ['Importing a hand-edited backup can no longer reset settings by accident.'] },
  { v: '6.4', date: '2026-10-29', notes: ['The number of sets you plan for a movement always wins.'] },
  { v: '6.3', date: '2026-10-29', notes: ['A note that the automatic protein number is a general guide.'] },
  { v: '6.2', date: '2026-10-29', notes: ['Support Tally moves to the top of Settings.'] },
  { v: '6.1', date: '2026-10-29', notes: ['An install prompt for the web app, and proper icons everywhere.'] },
  { v: '6.0', date: '2026-10-29', notes: [
    'The calorie estimate shows as soon as it can be worked out, with a warning while it is early.',
    'Browse by Muscle splits into Main target and Also works, with an equipment filter.',
  ] },
  { v: '5.8', date: '2026-10-29', notes: ['One daily protein target: 100 g for women, 140 g for men, 120 g until set. Three quarters of it counts as fine.'] },
  { v: '5.7', date: '2026-10-28', notes: [
    'Planned movements remember how many sets you plan.',
    'The Guide shows Starting out, Building and Maintaining ranges.',
  ] },
  { v: '5.6', date: '2026-10-28', notes: ['The Android app, built and published here with every release.'] },
  { v: '5.5', date: '2026-10-14', notes: [
    'Sets per muscle each week, and recommended muscles, in the Guide.',
    'A Stop button on the timer, and a note when exact alarms are off on Android.',
  ] },
  { v: '5.4', date: '2026-10-13', notes: [
    'Cardio targets.',
    'Remove a movement, stretch or cardio along with its logged days; delete a day in History.',
  ] },
  { v: '', date: '2026-08-21', notes: [
    'The first release: Tally as an installable web app, in English and Thai. Your data stays on your device.',
  ] },
];
