# Project report: Tally

What was asked, decided, added, changed, removed and kept in this project, from the first day. **Update it in every pull request or push** (the rule is in `CLAUDE.md`). To catch up, read as far as "Complete log"; the log is for looking things up.

## What this project is

Tally is a private training and body log. You record weight, food, lifts, body measurements, stretches and cardio, and it works out a daily calorie estimate from your own logs, a protein target, what to lift next time, and how many sets each muscle gets a week.

- **Web app:** https://popo54321.github.io/tally/, installable on any phone or computer.
- **Android app:** an APK from the Releases page.
- **Free, with no account, adverts or subscription.** Logs stay on the device.
- **Built with** TypeScript and JavaScript in `src/`, joined into one `index.html`. See `src/README.md` for the folders and `tests/README.md` for the checks.

*How to read this report: it was put together afterwards from commits, releases and project files. Most instructions were given in chats that aren't stored here, so a decision is marked "owner" only where the project says so.*

## Where it stands now

As of 2 January 2027:

- **Version:** 11.4, on the website and for Android since 2 January 2027. 11.0, 11.1 and 11.2 all came out on 28 December. Po: "You also get my permission to keep working amd merge and complete the job by yourself."
- **Unmerged work:** nothing outstanding. One old branch, `tally-5.6`, isn't merged, but its work shipped in 5.7 (1854d36).
- **Issues:** none on GitHub. Work goes straight onto version branches, so there is only one pull request.
- **Limits to know about:**
  - Nothing is backed up automatically. People save a backup file themselves, and the app reminds them (README).
  - On iPhone, the Home Screen app and Safari keep separate data (README).
  - The screen-picture comparison is no longer run automatically, because it took too long (c84c149). Run `npm run pictures` by hand after a visual change.

## Latest changes

Newest first. Every pull request or push adds an entry here, with what was asked, added, changed, removed and kept, the decisions and their reasons, and what was and wasn't checked.

### 2027-01-02: Copy for your AI at the top of This Week (11.4)

- **Asked for (Po):** "Instead of in the bottom, can you move it up to the top of that card? I think it's easier to see and look and understand where it is."
- **Changed:** the button, its line, its message and its text box sit straight under the card's title, above the week's numbers. 11.3 had them at the bottom.
- **Added:** a check that the button stays above the numbers.
- **Removed:** nothing.
- **Kept:** the report it makes and its wording.
- **Decisions:** the place is Po's, and it replaces the AI's suggestion of under "The one thing".
- **Checked:** every automatic check, and pictures on phone and computer. **Not checked:** a real phone.

### 2027-01-02: Copy for your AI moves to History (11.3)

- **Asked for (Po):** "Shouldn't after we change layout the copy for AI should stay with history?" He said yes to putting it under This Week.
- **Changed:** the button "Copy for your AI to analyse", its message and its text box moved from Settings, Backup to the bottom of the This Week card in History.
- **Added:** one line beside it, "Copies your whole log, with a summary", because the card itself is only about this week.
- **Fixed along the way:** the Backup card is shorter now, so the tour's explanation covered part of it. That step now points at the Save backup file button.
- **Removed:** the button's old place in Settings. There is no second copy.
- **Kept:** the report it makes, word for word, and everything about backups and moving to another device.
- **Decisions:** moving it is Po's idea. The AI suggested under "The one thing", so nobody has to scroll past 14 days to reach it. Why it was in the wrong place: it was already inside the Sync card, and the tabs in 11.0 moved that card whole.
- **Checked:** every automatic check, with a new one that the button, message and report show under This Week on phone and computer. **Not checked:** a real phone.

### 2026-12-29: Technical work never waits for Po

- **Asked for (Po):** AIs should do the coding, merging, building and other production work "right ahead instead of pause and wait for me". He asked for this rule in every project.
- **Changed:** the block "Po's rules for every AI" in `CLAUDE.md` is now the newest shared version. It adds this standing permission and a short summary of his design rules.
- **Kept:** the app and this project's own rules. Money, other people and anything that can't be undone still need his yes.
- **Checked:** only `CLAUDE.md` and this report changed.

### 2026-12-28: More stretching kit, and picking how to do each stretch (11.2)
- **Asked for (Po):** "on the guide and stretch equipment you add more equipment like slant board too. Also when we click add each level stretch to routine we can select equipment we want or just bodyweight too amd you give out the routine according to that." And: "always show alternative to pick if you have stretching for both equipment and bodyweight".
- **Added:** nine kinds of kit in My Gym (slant board, foot rocker, yoga wheel, bolster, sturdy chair, wall bars, floor sliders, leg stretching machine, toe spacers) and 24 stretches, also in the Guide; every version of a stretch side by side in the journey; a button that adds a level to the routine; a choice of kit for the whole routine, or just bodyweight; three safety lines.
- **Changed:** a new routine starts empty and you add body parts to it. In 11.1 all nine were in from the start. A routine made earlier keeps its body parts.
- **Removed:** nothing.
- **Kept:** the levels, doses and times, and what people have ticked and measured.
- **Decisions (AI's):** which kit and stretches to add; kit is used first when the person has it, except where the stretch is the milestone itself; versions without the kit show greyed.
- **Checked:** every test, with new ones for 1,024 mixes of 21 kinds of kit, picking versions, and updating from 11.0 and 11.1. **Not checked:** a real phone, or the new stretches by a physiotherapist.

### 2026-12-28: Levels by body part, with realistic amounts and times, in the Stretching Journey (11.1)
- **Asked for (Po):** "do you really think just 10 minute of stretching everyday will really take stiff person past each level? And how long the estimate will be. I want realistic help fixing the body guide". Then: "sometimes some body part is already on another level, but right now if you cannot move everything past that level, you stuck. So you should have the level separated by body part, not level clumped together like this. So yeah, fix that."
- **Found wrong in 11.0:** ten levels for the whole body meant one tight part held up the rest. Most parts of the body got 2 to 5 minutes a week, under what studies find useful. Sharing a routine between alternate days halved that without saying so. Nothing said how long a level takes.
- **Added:** nine body parts, each with its own levels that move on by themselves; a choice of which body parts the routine works on; weeks, months or years for each level; "Is this really enough? What to expect"; your own pace from what you measured, and what to try after 8 weeks without gain; a reminder to check finished milestones after 60 days; a test that the Android build number goes up with each version, because 11.0 missed it.
- **Changed:** the amounts go by minutes a week for each part of the body, 5 for the easiest milestones and 10 for the rest. Stretches for the same muscle share them. A routine made by 11.0 gets the new amounts by itself unless it was changed by hand.
- **Removed:** the ten levels for the whole body and their names, and the line saying Tally never gives a time for a level.
- **Kept:** the 73 milestones, what people have ticked and measured, the kit rule, and the shorter routine on alternate days.
- **Decisions:** levels by body part are Po's. The AI's: the nine parts and which milestone is on which level, the times for each level, 5 and 10 minutes a week, and the alternate days staying as the suggestion over 15 minutes. Sources are in `plans/mobility-coach.md`.
- **Not checked:** by a physiotherapist, on a real phone, or against anyone's real progress. The two Bandy studies, Thomas and the dancer study were read as summaries only.

### 2026-12-28: The shorter layout and the Stretching Journey are built (11.0)

- **Asked for (Po):**
  - "Yes! this is what I talking about. Build this new redesign and add in the streaching journey to it too. But before building it revise the streaching milestone first. Rightnow I see it as just 73 list. Make it a level start from easiest to hardest and estimate how each routine to unlock that level going to take per day too."
  - "Also routine will build using only equipment the user have automatically."
  - "also add yoga mat and yoga block into equipment list too"
- **Added:**
  - Tabs on every page, the pages along the bottom of a phone, the week in one row, and two columns on a computer (`src/ui/layout.ts`, `src/styles/layout.css`).
  - The Stretching Journey, on the Guide page: 73 milestones in ten levels, minutes a day for each, how far away you are, and a daily routine (`src/data/journey.ts`, `src/core/journey.ts`, `src/ui/journey.ts`).
  - Yoga mat and yoga block, in a new Stretching kit group in My Gym. Ten stretches: seven with a block, two for the toes, seated leg lifts.
  - A tour step for the journey, a line in "Copy for your AI", and an entry under "Where these numbers come from".
- **Changed:** History shows 14 days at a time instead of 60. After a restart Tally opens the tab you were on, as well as the page. Foam roller, strap, massage ball and stick moved from "Cardio and mobility kit" to "Stretching kit". The build writes nested style rules out in full, so older phones can read them.
- **Removed:** nothing.
- **Kept:** colours, type, cards, wording and the six pages. Old backups still load, and leave the journey as it is.
- **Decisions:**
  - Po: the levels, minutes a day, kit from My Gym only.
  - The order of the levels, the length of holds and the warnings are the AI's judgement. No published list puts these in one order.
  - The journey is on Guide because on the Workout page its tab was over four screens long.
  - Over 15 minutes, the routine is made as two on alternate days, which follows Po's earlier idea. The person can choose one instead.
  - A routine the person has changed is never updated without asking. Milestones that need missing kit never hold a level up. Hidden stretches are never used.
  - A mat is never required, because every floor stretch can be done without one.
- **Fixed along the way:** closing the tour in the moment it opened a step could log an error.
- **Checked:** every automatic check. Against 10.5, all controls and lines of text are still there, on phone and computer, with data and empty. About 3,000 buttons pressed. Longest phone page: 9,301 pixels before, 2,739 now. The routine was tried with all 1,024 mixes of ten kinds of kit. **Not checked:** a real phone, a screen reader, the Android app, or the stretching advice by a physiotherapist.
- **Next:** Po says whether it goes live.

### 2026-12-28: The first redesign was turned down; a second prototype keeps today's design

- **Asked for (Po):** "this is all look worse than the original design. You simplify too much and our complex system turn to something shallow. I even see missing detail here and there. Use the same design, keep everything and trying to make the layout less complex or less dragging long and long. But also don't remove any feature."
- **Added:** `plans/layout-prototype/`, a second prototype made from the real app, with checks that compare it with today's app. The links are in `plans/redesign.md`.
- **Changed, in the prototype only:** each page is split into tabs, the pages sit along the bottom on the phone, the week takes one row, long explanations fold, and the computer has two columns.
- **Removed:** the paper logbook, the other two looks, the four places instead of six, and the four questions about them. No feature of the app.
- **Kept:** the app stays at 10.5. Colours, type, cards, wording and the six pages are today's.
- **Decisions:** Po: same design, no feature removed. The way the cards are split into tabs is a suggestion he hasn't seen yet.
- **Checked:** all 494 controls and about 1,100 lines of text in today's app are in the new layout, on phone and computer, with data and empty. Every button pressed. The longest phone page went from 9,444 pixels to 2,582. **Not checked:** a real phone, a screen reader and the Android app. All five colour presets fit.
- **Next:** Po looks at it. Nothing is built before his yes.

### 2026-12-28: The redesign prototype is finished

- **Asked for (Po):** finish the prototype. Prototype only, nothing built into the app.
- **Added, in the prototype:** the backup reminder on Today, "What I write down" under More, "Clear food", and "This week" on the phone. The computer layout gained the fasting day button and the body measurements link.
- **Changed, in the prototype:** the eight fixes in `plans/redesign.md`, and the faults found while pressing through it, which are listed there. The files in `plans/redesign-prototype/` match the saved prototype.
- **Removed:** nothing.
- **Kept:** the app stays at 10.5.
- **Decisions:** none by Po yet. "What I write down" was added because the start page promises you can change your choice any day, and nothing let you.
- **Checked:** every page, button and pop-up, pressed in a real browser at phone and computer size. **Not checked:** a real phone, and a screen reader.
- **Next:** Po reviews it and answers the four questions in `plans/redesign.md`.

### 2026-12-28: The prototype's files are kept here

- **Asked for (Po):** hand the rest of the redesign prototype to Claude Duet.
- **Added:** `plans/redesign-prototype/`, the files the prototype is made from, so another chat can carry on.
- **Changed / removed:** nothing in the app.
- **Checked:** the files build the prototype. **Not done:** the eight fixes in `plans/redesign.md`.

### 2026-12-28: Two jobs added to the pipeline

- **Asked for (Po):** "add this into pipeline first": coaching for stretching and mobility, with as long a list of common milestones as possible for him to review. Also the redesign for beginners. Put both in the repository and merge, then finish the design.
- **Added:** `ROADMAP.md`, the list of jobs in order; `plans/redesign.md`, with the prototype link, what is wrong now, and what is left to do; `plans/mobility-coach.md`, with 73 milestones and the stretches in Tally that match each one.
- **Changed:** this report's list of next steps now points to the roadmap. Nothing in the app.
- **Removed:** nothing.
- **Kept:** the app stays at 10.5.
- **Decisions:**
  - Po: the mobility coach makes a new daily routine from the goals you tick. It is saved in Tally's routine system and uses its stretches, but is not put together from routines you already have. It grows with each goal and can be split into two or three that alternate.
  - The redesign comes first, because Po asked to go back to it next.
  - Everything marked as a suggestion in the plans waits for his answer.
- **Checked:** every stretch named in the list exists in Tally's library. **Not checked:** the milestone sources were read as search summaries only, and most pass marks have no source yet.

### 2026-12-27: 10.5 published

- **Changed:** the tests now compare with 10.5. Nothing in the app.

### 2026-12-27: Missed days fill themselves, stay up to date, and odd days are asked about (10.5, PR #8)

- **Asked for (Po):**
  - Days filled with ≈ before the update did not move, but deleting the number and adding it again gave a new one. "Make sure that it automatically updating every day and it go backward, and don't go back just 14 days", moving with the number in the window.
  - Estimates in a colour that pops, able to be any colour, instead of slanted.
  - A day that passes with nothing logged turns into an estimate by itself: weight, protein and calories.
  - It has to hold for real trips: two weeks to a month or more with no scales, no food and nothing logged. "If any of the logic gonna fail this real life use case, you need to fix it too."
  - A pop-up the next day when a day's numbers look wrong (10, 20 or 200 kcal and not marked as fasting), with a button to turn it into an estimate.
- **Cause of the first:** 10.4 only updated gaps of 7 days or more, for 14 days after the gap, and only at Save entry.
- **Found by simulating trips of 14, 21, 30 and 45 days:** the filled days held up, but the maintenance estimate did not. After a trip as long as the window it went blank for a day, then ran 900 to 2,000 kcal off for a week, reading a few days of travel water as fat.
- **Added:**
  - Past days fill themselves, each number only where the day has none. Today, fasting days, days before the first food log and breaks of over 60 days are left alone.
  - The "Check yesterday" pop-up (`src/ui/oddday.ts`): use an estimate, go and check, I was fasting, or it's right. It looks at the last 7 days, one at a time. ✕ asks again next time.
  - A theme colour, Estimated numbers, with its own shade in every preset. It is darkened or lightened just enough to stay readable.
- **Changed:**
  - Every ≈ number, however old, is worked out again when Tally opens, on coming back to it, and at each change to a day or setting. It equals what deleting it and tapping ≈ would give.
  - The Window (14, 28 or 91 days) decides how many days either side are read for the usual calories and protein. It was fixed at 21 before and 14 after.
  - Estimated weights no longer count as weigh-ins in the maintenance estimate, weight chart, changes and weekly review, and filled days do not count as logged. Without this, filling weight in every day would have made the maintenance estimate look surer than it is.
  - Long gaps (7 to 60 days with no food and no weigh-in) no longer use up the window, so after a trip it still reaches the weeks before it. The weight trend is read separately on each side, leaving out the first five days home. With the 28-day window the typical miss is now about the same as before the trip, instead of 900 or more.
  - "7-day", "30-day" and weekly weight changes show nothing, rather than a change measured against before the trip.
  - + on an estimated box starts from your first real meal instead of adding to the estimate.
- **Removed:** the 10.4 limits; the "Fill all" button and its Undo, since days fill themselves; ✕ in History on a past day that holds only estimates, since it would fill itself again.
- **Kept:** typed numbers never change by themselves, not even a typed 0; the ≈ buttons; the weight a gap ended at is still read from the 14 days after it.
- **Decisions:**
  - Po reversed the 10.2 rule that nothing fills in by itself, and dropped the 10.4 limits.
  - "The window" was read as the Window setting on the Adaptive Calorie Target card.
  - "Looks wrong" means: calories under 500 or a third of the usual, or over three times it; protein under a quarter or over four times; weight more than 6% from the weigh-ins around it. A light or heavy day should not set it off.
  - The pop-up shows inside Tally when it is opened, not as a phone notification.
  - An old day is always checked, but moves only when something it reads changes.
- **Checked:** every automatic check, and all of the above in a real browser at phone and computer size. In 300 simulated people with the 28-day window, estimates miss by the same as 10.4 (two weeks away: 182 kcal a day on average; 149 with 91 days, 229 with 14). **Not checked:** a real phone.

### 2026-12-27: 10.4 published

- **Changed:** the tests now compare with 10.4. Nothing in the app.

### 2026-12-27: Fill a whole gap at once; its estimates follow later weigh-ins (10.4, PR #6)

- **Asked for (Po):** could missed-day estimates be better, in the sums and in how they update themselves? Of four suggestions: "Just build option 1 and option 2."
- **Added:**
  - A "Fill all" button on any day of a gap of two or more missed days. It puts calories and protein into every empty day at once, with Undo. Logged numbers and workouts inside the gap are kept.
  - After a gap of 7 days or more, saved ≈ numbers are worked out again at each Save entry until 14 days after the gap, then stay fixed. The save message says when that happened, and a filled day says until when it can move.
  - `src/ui/gapfill.ts` and `tests/gapfill.mjs`.
- **Changed:** a gap that runs up to yesterday is now read as one. Before, each of its days used only the days before it, so they got different numbers. If nothing was weighed after a long gap, the last three days inside it show where the weight ended.
- **Removed:** nothing.
- **Kept:** nothing is filled in unless you tap; typed numbers never change; the sums themselves; a gap can be 60 days at most.
- **Decisions:**
  - Only gaps of 7 days or more follow later weigh-ins, because trials showed no gain for 1 and 5 days.
  - "Fill all" leaves weight empty, because the maintenance estimate would read made-up weights as weigh-ins.
  - Not built: a likely range beside each estimate, and an automatic calorie target (options 3 and 4). Po chose 1 and 2 only.
- **Checked:** every automatic check, simulated people, and the button, Undo and updating in a real browser at phone and computer size. The gain from following weigh-ins is modest in the project's own simulation (typical miss 209 kcal a day down to 200 after two weeks away) and larger when more water is held. **Not checked:** a real phone.

### 2026-12-26: 10.3.3 published

- **Asked for (Po):** "Just merge everything you finished from now on".
- **Changed:** finished work in Tally is merged without asking each time. The tests now compare with 10.3.3. Nothing in the app.

### 2026-12-26: Tally reopens where you were (10.3.3, PR #4)

- **Asked for (Po):** after tapping the timer alert, go to the Workout page, not Body.
- **Added:** the open page and how far down it was are kept on the device (`src/ui/place.ts`, not part of backups). After a restart Tally opens there.
- **Changed / removed:** nothing else.
- **Kept:** Tally opens on Body after more than 2 hours away.
- **Decisions:** it returns to whichever page you left, not always Workout, so it also suits other pages. The 2-hour limit was chosen by the AI: long enough for rests and cardio, short enough that a new visit starts on Body.
- **Checked:** every automatic check, and the restart in a real browser. **Not checked:** a real Android phone.

### 2026-12-26: 10.3.2 published

- **Asked for (Po):** merge PR #3 and publish the Android release.
- **Changed:** the tests now compare with 10.3.2, and the list of expected differences is empty again. Nothing in the app.
- **Checked:** the website serves 10.3.2, and the release holds the app file and the no-install update. **Not checked:** installing it on a real phone.

### 2026-12-26: Targets set by set, and the workout form survives a restart (10.3.2)

- **Asked for (Po):** after 6, 6, 3 the guide should push for 6, 6, 4, not 4, 4, 4; check how the guide picks its numbers and make it better. Then: tapping the timer alert brought Tally back with only the one logged set, and the two waiting sets gone.
- **Changed:**
  - Next-session targets are worked out for each set. The weakest sets go up by one rep (five seconds for holds) and the others hold what they did, between the bottom and top of the range. This covers ordinary sessions, sets below the range, and building back up after a weight that was too heavy. Before, the weakest set plus one was asked of every set.
  - The advice line lists the same numbers as the boxes, also when the day plans more or fewer sets than last time. The method note in Settings explains the new rule.
  - The Android timer alert returns to the open screen. Before, it closed the screen and started the app again.
- **Added:** the workout form is kept on the device as you left it for 12 hours: waiting sets, reps typed but not saved, and movements added or dropped for the day (`src/ui/logdraft.ts`). It is not part of backups. New test: `tests/logdraft.mjs`.
- **Removed:** nothing.
- **Kept:** two sessions at the top before the weight goes up; a heavier weight starts from the bottom of the range; the linear, weekly wave and undulating methods and the deload week still give one number for every set, because that is how those methods work.
- **Decisions:**
  - The weakest set is measured against the last session only, as in Po's example (6, 6, 4, although the third set had done 5 the time before).
  - The form is kept as well as fixing the alert, because Android can also close the app by itself when memory is short, and because that part reaches phones without a full install.
  - The Android shell number stays at 2, so phones on 9.8 or later still get this update without an install. The alert fix itself is in the Android shell, so it needs the 10.3.2 app file installed once. Without it, a tap still restarts Tally, but the sets come back.
- **Checked:** every automatic check, 5,000 random sessions for the new rule, the restart in a real browser, and the form at phone and computer size. **Not checked:** the alert on a real Android phone.
- **Known and left:** weight, food and body measurement boxes typed but not saved are still lost if Android closes the app by itself.

### 2026-12-24: This report

- **Asked for:** a report of all the movement of the project, kept from now on by every AI, and written backwards for everything done so far.
- **Added:** `PROJECT-REPORT.md`; Po's rules for every AI in `CLAUDE.md` (a new file); `AGENTS.md`, which points other AI tools to it.
- **Changed:** nothing in the app.
- **Removed:** nothing.
- **Decisions:** the past is written only from what the repository holds. Where no reason was written down, it says "reason not recorded".
- **Checked:** every pull request, release and commit is in the log at the end. **Not checked:** the chats where most instructions were given, because GitHub doesn't hold them.

## The story so far

**1. First web app (21 August to 14 October, up to 5.5).** The first commit was an installable offline app in English and Thai, copied from an existing Android build (f26d8e7). Most commits until 13 October are named only "Update", so their reasons aren't recorded. Thai was removed on 13 October (8ecda09). Cardio targets, deleting logged items and weekly sets per muscle arrived in 5.4 and 5.5 (release notes).

**2. Android releases and a busy week (28 October to 1 November, 5.6 to 7.9).** Android builds started coming from GitHub. The library grew to 592 lifts, 103 stretches and 28 cardio types. Protein became one simple daily target. The calorie estimate began to show as soon as it could be worked out, with a warning while it was early. A welcome message explained the idea: use only the part you need, consistent logging matters more than exact logging, and your own numbers win (6.8, 6.9). The Android app dropped "Pro" from its name (7.2). Stretches and cardio got sets, charts were reworked, and text size became adjustable.

**3. Small tools (4 to 7 November, 8.0 and 8.1).** A plate calculator, then "target and what's left" under Energy and Protein.

**4. The rebuild (10 November, 9.0 and 9.1).** The app had been one large file. It was split into clear parts, step by step. Before any change, every screen of 8.1 was photographed and every calculation recorded. Each step had to match: 602 of 602 pictures and 58 calculations at the end (e8a07a7). Version 9.0 added only "copy this day". Version 9.1 then made the calorie estimate steadier and showed a likely range.

**5. Routines and self-updating (12 to 15 November, 9.2 to 9.8.1).** A guided tour was added. Named routines replaced pinning exercises to weekdays (9.4). The Android app learned to update itself (9.7). The first method was blocked on some phones, so 9.7.2 switched to Android's standard install screen, and from 9.8 most updates need no install. Three small releases (9.7.1, 9.7.3, 9.8.1) existed only to try the updater.

**6. Missed days, coaching and travel (24 November to 17 December, 9.9 to 10.3.1).** Tally shows how much was lifted today, with a fun comparison (9.9). Progression methods and lighter "deload" weeks came in 10.0. Filling in missed days went through three designs on 13 December (see Changed). Travel plans arrived in 10.3, and two faults were fixed in 10.2.2 and 10.3.1.

## Decisions

| Date | Decision | Who made it | Why | Source | Still in force? |
|---|---|---|---|---|---|
| 21 Aug | Everything stays on the device, with no account or server | Not recorded | Privacy | f26d8e7, README | Yes |
| 13 Oct | English only | Not recorded | Reason not recorded | 8ecda09 | Yes |
| 29 Oct | One protein target a day instead of a figure per kilogram | Not recorded | One number covers nearly everyone (method notes in `src/i18n/en.ts`) | 56fb5dd | Yes |
| 29 Oct | Calorie windows of 14, 28 or 91 days | Not recorded | Whole weeks hold the same mix of weekdays and weekends; "All" skewed the estimate | ec92189, 144df80 | Yes |
| 29 Oct | A planned number of sets always wins | Not recorded | The app kept putting 2 sets back to 3 | 471e076 | Yes |
| 30 Oct | Consistent logging is enough; it need not be exact | Owner's published statement | People misjudge the same food the same way each time | 538a056 | Yes |
| 31 Oct | Free for good: no adverts, paywall or premium tier | Owner's published statement | The maker doesn't like subscriptions | 7c31c0d, e24bb45, README | Yes |
| 31 Oct | Rename the app but keep its hidden ID | Not recorded | So updates install over old copies and keep data | 0beb075 | Yes |
| 10 Nov | Rebuild without changing any screen or number | Not recorded | Reason for the rebuild not recorded | 070a174 to e8a07a7 | Done |
| 14 Nov | Routines replace weekday pins | Not recorded | Reason not recorded | d18a396 | Yes |
| 14 Nov | Compare each version with the last reviewed one | Not recorded | Reason not recorded | 19cd99b | Yes |
| 14 Nov | The app goes online only to update itself | Not recorded | Easy updates while logs stay offline | 846c0b6 | Yes; changed the August promise of no requests at all |
| 13 Dec | Estimate a missed day only when asked | Not recorded | "Nothing is filled in by itself any more" (release notes) | 28527d7 | Yes; replaced 10.0 and 10.1 |

## Added

- **Food and body:** early estimate with warning (6.0), likely range (9.1), target and what's left (8.1), fasting days (7.5), estimates for missed days (10.0 to 10.2).
- **Training:** bigger library (5.8, 7.0), stretch and cardio sets (7.4), plate calculator (8.0), routines and supersets (9.4), coaching after a failed step up (9.3), progression methods and deload weeks (10.0), travel plans (10.3).
- **Screens:** trend charts for mobility and cardio (7.0), text size from 90% to 150% (7.7), folding cards (9.3), guided tour (9.2), welcome message (6.8).
- **Updates:** install prompt (6.1), self-updating Android app (9.7), What's new and a full update log (9.8).

## Changed

- **Rep ranges** were renamed twice on 29 October: Strength, then Heavy and Build, then Power and Muscle (ae0d895, 6ea4d89, 5951079).
- **Fasting day** began as a zero entry and became a mark that leaves the log alone, within 7.5 (bbb8953, 89d1c60).
- **Missed days** began as a card to fill in (10.0), then filled themselves (10.1), then became a ≈ button beside an empty box (10.2). The protein estimate moved to your usual daily amount (10.2.1).
- **The calorie estimate** stopped being called a measurement (6.6), respects a target you set yourself (6.8), and handles odd weigh-ins better (9.1).
- **Chart windows** settled on 14, 28 and 91 days or All (7.0), opening on 28 days (7.3).
- **Full strength chart:** tapping a ninth movement now swaps out the oldest one instead of refusing (d6385e1).

## Removed or reverted

| When | What | Why |
|---|---|---|
| 13 Oct | Thai version | Reason not recorded (8ecda09) |
| 29 Oct | Calorie window "All" and the 21-day window | "All" skewed the estimate; 90 days, then 91, took the other's place (ec92189, 144df80) |
| 29 Oct | "Size (8 to 12)" rep range | A second strength range replaced it; existing choices were kept as Custom (ae0d895) |
| 29 Oct | Install card in a lower position | Moved back up within the same version (a9ec06c, 6c403c0); reason not recorded |
| 31 Oct | The name "Tally Pro" | Reason not recorded (0beb075) |
| 4 Nov | Plates button on each lift | The calculator stands alone; it never reached a release (b19b147) |
| 14 Nov | Pin buttons | Routines replaced them (d18a396) |
| 13 Dec | Automatic filling of missed days | Estimates only when asked (28527d7) |

Some versions were never published on their own. 5.9 went out inside 6.0, 7.3 inside 7.4, 7.6 and 7.7 inside 7.8, and 9.3 inside 9.4. 10.2 went out as 10.2.1.

## What stayed the same

- Offline use, no account, and free for everyone.
- Old backups and old data still load. The app can also go back to an earlier version without losing days (2493675).
- Numbers typed by the person beat the app's suggestions.
- One Android signing key and one app ID, so updates keep the data.

## Problems found and how they were fixed

| Problem | Fix |
|---|---|
| 5.6 shipped without its planned features | 5.7 carried them (1854d36) |
| A hand-edited backup could reset settings | Bad sections are ignored (6.5, 6fd05c0) |
| The Android app swallowed links to other sites | They open in the phone's browser (b6fe818) |
| Chart labels were unreadable on phones | Charts are drawn at their real width (7.8, 651df9c) |
| Updating was aborted on some phones | Android's standard install screen (9.7.2, 4025ddf), then most updates without any install (9.8, cb096e2) |
| Setting a deload week could bring a lift back at 0 kg | Earlier training always counts; tested on 4,000 random histories (10.2.2, f956473) |
| The calorie window said "not full yet" after months of logging | It is full once weigh-ins go back to its first day (10.3.1, PR #1) |

## Open questions and next steps

- The reason for dropping Thai isn't recorded. Ask before adding or refusing languages.
- The screen files moved from the old version are meant to become typed files one at a time (`src/README.md`). No date is recorded.
- The project has no handover file for new chats, only the README files.
- `tests/README.md` lists fewer feature checks than `npm test` now runs (`estimate` to `routines`; later ones such as `backfill`, `progression` and `travel` are missing).
- Planned work is in `ROADMAP.md`.

## Complete log

Newest first, up to 24 December 2026, made by script from GitHub and the git history. Later work goes under "Latest changes" above.

### Every pull request

| # | Opened | Outcome | Title | Branch |
|---|---|---|---|---|
| [1](https://github.com/popo54321/tally/pull/1) | 2026-12-17 | merged 2026-12-17 | Tally 10.3.1: calorie window no longer stays "not full yet" after months of logging | `claude/nice-heisenberg-goyt2k` |

### Every release

| Date | Version | Title |
|---|---|---|
| 2026-12-17 | v10.3.1 | Tally 10.3.1 |
| 2026-12-15 | v10.3 | Tally 10.3 |
| 2026-12-15 | v10.2.2 | Tally 10.2.2 |
| 2026-12-13 | v10.2.1 | Tally 10.2.1 |
| 2026-12-13 | v10.1 | Tally 10.1 |
| 2026-12-13 | v10.0 | Tally 10.0 |
| 2026-11-24 | v9.9 | Tally 9.9 |
| 2026-11-15 | v9.8.1 | Tally 9.8.1 |
| 2026-11-15 | v9.8 | Tally 9.8 |
| 2026-11-15 | v9.7.3 | Tally 9.7.3 |
| 2026-11-15 | v9.7.2 | Tally 9.7.2 |
| 2026-11-15 | v9.7.1 | Tally 9.7.1 |
| 2026-11-14 | v9.7 | Tally 9.7 |
| 2026-11-14 | v9.6 | Tally 9.6 |
| 2026-11-14 | v9.5 | Tally 9.5 |
| 2026-11-14 | v9.4 | Tally 9.4 |
| 2026-11-12 | v9.2 | Tally 9.2 |
| 2026-11-10 | v9.1 | Tally 9.1 |
| 2026-11-10 | v9.0 | Tally 9.0 |
| 2026-11-07 | v8.1 | Tally 8.1 |
| 2026-11-04 | v8.0 | Tally 8.0 |
| 2026-11-01 | v7.9 | Tally 7.9 |
| 2026-10-31 | v7.8 | Tally 7.8 |
| 2026-10-31 | v7.5 | Tally 7.5 |
| 2026-10-31 | v7.4 | Tally 7.4 |
| 2026-10-31 | v7.2 | Tally 7.2 |
| 2026-10-31 | v7.1 | Tally 7.1 |
| 2026-10-31 | v7.0 | Tally 7.0 |
| 2026-10-30 | v6.9 | Tally 6.9 |
| 2026-10-30 | v6.8 | Tally 6.8 |
| 2026-10-30 | v6.7 | Tally 6.7 |
| 2026-10-30 | v6.6 | Tally 6.6 |
| 2026-10-29 | v6.5 | Tally 6.5 |
| 2026-10-29 | v6.4 | Tally 6.4 |
| 2026-10-29 | v6.3 | Tally 6.3 |
| 2026-10-29 | v6.2 | Tally 6.2 |
| 2026-10-29 | v6.1 | Tally 6.1 |
| 2026-10-29 | v6.0 | Tally 6.0 |
| 2026-10-29 | v5.8 | Tally 5.8 |
| 2026-10-28 | v5.7 | Tally 5.7 |
| 2026-10-28 | v5.6 | Tally 5.6 |

### Every commit on the main branch (127)

| Date | Commit | What | Files | Lines added | Lines removed |
|---|---|---|---|---|---|
| 2026-12-17 | `058b978` | Tests: baseline moves to the published 10.3.1 | 1 | 2 | 2 |
| 2026-12-17 | `d1c28d4` | Tally 10.3.1: the calorie window no longer stays "not full yet" after months of logging | 8 | 34 | 9 |
| 2026-12-15 | `5ee8a4b` | Tests: baseline moves to the published 10.3 | 2 | 2 | 3 |
| 2026-12-15 | `53f6319` | Tally 10.3: travel plans | 17 | 1044 | 322 |
| 2026-12-15 | `c11937b` | Tests: baseline moves to the published 10.2.2 | 1 | 2 | 2 |
| 2026-12-15 | `f956473` | Tally 10.2.2: setting the deload week no longer wipes earlier training | 7 | 83 | 11 |
| 2026-12-13 | `db01dc8` | Tests: baseline moves to the published 10.2.1 | 1 | 2 | 2 |
| 2026-12-13 | `805ed70` | Tally 10.2.1: protein estimates use your usual daily protein | 8 | 28 | 31 |
| 2026-12-13 | `264cb70` | Tests: baseline moves to the published 10.2 | 2 | 2 | 4 |
| 2026-12-13 | `28527d7` | Tally 10.2: estimate buttons on the day page, no automatic fill | 17 | 251 | 258 |
| 2026-12-13 | `f3be2a9` | Tests: baseline moves to the published 10.1 | 2 | 2 | 3 |
| 2026-12-13 | `55957b3` | Tests: a newer version is 99.0, now that 10.0 is out | 1 | 1 | 1 |
| 2026-12-13 | `c23a5fc` | Tally 10.1: missed days fill themselves | 21 | 570 | 740 |
| 2026-12-13 | `13b024e` | Tests: baseline moves to the published 10.0 | 2 | 2 | 12 |
| 2026-12-13 | `d3a2842` | Tally 10.0: fill missed days; progression methods and deload weeks | 35 | 1653 | 305 |
| 2026-11-24 | `c34bc3f` | Tests: baseline moves to the published 9.9 | 2 | 2 | 3 |
| 2026-11-24 | `9f663bc` | Tally 9.9: lifted today above Save entry | 15 | 253 | 8 |
| 2026-11-15 | `0171013` | Tests: baseline moves to the published 9.8.1 | 1 | 2 | 2 |
| 2026-11-15 | `e7d8f89` | Tally 9.8.1: version bump only, to try an app-files update from 9.8 (no install) | 5 | 7 | 5 |
| 2026-11-15 | `0bad936` | Tests: baseline moves to the published 9.8 | 2 | 2 | 5 |
| 2026-11-15 | `cb096e2` | Tally 9.8: most Android updates without an install; release notes | 25 | 613 | 36 |
| 2026-11-15 | `2456976` | Release notes: 9.7.2 no longer claims the install screen works on every phone | 3 | 4 | 4 |
| 2026-11-15 | `8928d2b` | Tally 9.8: release notes | 17 | 538 | 46 |
| 2026-11-15 | `fc34426` | Tests: baseline moves to the published 9.7.3 | 1 | 2 | 2 |
| 2026-11-15 | `6df73a1` | Tally 9.7.3: version bump only, to try the in-app update from 9.7.2 | 4 | 5 | 5 |
| 2026-11-15 | `c84c149` | Tests: no screen-picture check in CI or npm test (too slow; npm run pictures by hand); baseline moves to the published 9.7.2 | 5 | 11 | 24 |
| 2026-11-15 | `4025ddf` | Tally 9.7.2: updates use Android's standard install screen | 14 | 131 | 80 |
| 2026-11-15 | `cfe113f` | Tests: baseline moves to the published 9.7.1 | 1 | 2 | 2 |
| 2026-11-15 | `3468236` | Tally 9.7.1: version bump only, to try the in-app update from 9.7 | 4 | 5 | 5 |
| 2026-11-14 | `476cf1a` | Tests: baseline moves to the published 9.7 | 2 | 2 | 7 |
| 2026-11-14 | `846c0b6` | Tally 9.7: the Android app updates itself; your data is 100% offline | 24 | 1045 | 133 |
| 2026-11-14 | `661a54e` | Tests: baseline moves to the published 9.6 | 2 | 2 | 14 |
| 2026-11-14 | `d3e44f8` | Tally 9.6: wording pass | 13 | 118 | 98 |
| 2026-11-14 | `180af42` | Tests: baseline moves to the published 9.5 | 2 | 2 | 5 |
| 2026-11-14 | `c3d11e3` | Tally 9.5: stretch and cardio routines set their own targets | 14 | 253 | 67 |
| 2026-11-14 | `19cd99b` | Tests: compare with the last reviewed version instead of 8.1 | 19 | 350 | 7486 |
| 2026-11-14 | `d18a396` | Tally 9.4: routines replace weekday pins | 33 | 1764 | 459 |
| 2026-11-14 | `666d40c` | Tally 9.3: coaching headroom after a failed weight step; lifted-today line | 18 | 271 | 29 |
| 2026-11-14 | `d6385e1` | Tally 9.3: apply coaching to many movements; full strength chart swaps instead of refusing | 14 | 360 | 52 |
| 2026-11-14 | `685b259` | Tally 9.3: fold any card; plates on both sides or one side | 24 | 400 | 68 |
| 2026-11-12 | `49bce7d` | Redeploy the website for 9.2 | 0 | 0 | 0 |
| 2026-11-12 | `525b722` | Tally 9.2: How to use tour | 17 | 2836 | 2347 |
| 2026-11-10 | `5b1029a` | Tally 9.1: steadier, honest maintenance estimate | 13 | 299 | 71 |
| 2026-11-10 | `e8a07a7` | Tally 9.0: the rebuilt app, plus copy a day | 9 | 8414 | 5923 |
| 2026-11-10 | `9aae947` | Tests: 8.1 wording must stay identical; only the copy-a-day wording is new | 1 | 1 | 1 |
| 2026-11-10 | `09086d3` | Rebuild step 6: copy a whole day's plan to other days | 12 | 279 | 8 |
| 2026-11-10 | `f235e63` | Rebuild step 5, batch 6: the old single file is gone | 33 | 3145 | 2870 |
| 2026-11-10 | `cb0e937` | Rebuild step 5, batch 5: screen state gathered into ui/view.ts | 2 | 208 | 203 |
| 2026-11-10 | `f79644d` | Rebuild step 5, batch 4: loading and saving move to state/persist.ts | 5 | 250 | 198 |
| 2026-11-10 | `ef53a55` | Rebuild step 5, batch 3: one central app state instead of 15 loose variables | 2 | 391 | 371 |
| 2026-11-10 | `a918b8b` | Rebuild step 5, batch 2: data tidying moves to store/schema.ts | 5 | 323 | 241 |
| 2026-11-10 | `edc1813` | Rebuild step 5, batch 1: all wording moves to i18n/ | 5 | 1567 | 1556 |
| 2026-11-10 | `2493675` | Rebuild step 4: new day storage with six-month packing | 7 | 368 | 28 |
| 2026-11-10 | `927e13c` | Rebuild step 3, batch 5: libraries, themes, equipment and colour maths move out | 7 | 845 | 815 |
| 2026-11-10 | `b86c285` | Rebuild step 3, batch 4: strength, records and weekly sets move to core/ | 6 | 195 | 112 |
| 2026-11-10 | `f71fa7f` | Rebuild step 3, batch 3: weight trend and calorie estimate move to core/ | 5 | 127 | 54 |
| 2026-11-10 | `2b5dc7c` | Rebuild step 3, batch 2: nutrition, body and plate maths move to core/ | 6 | 171 | 91 |
| 2026-11-10 | `5323e71` | Rebuild step 3, batch 1: dates, number formatting and meal sums move to core/ | 10 | 166 | 44 |
| 2026-11-10 | `e40c155` | Tests: wait for messages to fade, ignore a few faint stray blended pixels | 3 | 22 | 10 |
| 2026-11-10 | `75ec79d` | Rebuild step 2: project skeleton and build step | 15 | 7930 | 3 |
| 2026-11-10 | `070a174` | Rebuild step 1: record the 8.1 app as permanent tests | 16 | 7678 | 0 |
| 2026-11-07 | `777c2bb` | Tally 8.1: target and what's left under Energy and Protein | 3 | 27 | 6 |
| 2026-11-04 | `b19b147` | Plate calculator stands alone: no Plates button on lifts | 2 | 10 | 37 |
| 2026-11-04 | `f3e016e` | Tally 8.0: plate calculator | 3 | 191 | 8 |
| 2026-11-01 | `b456788` | Tally 7.9: calorie dot on the Nutrition card | 3 | 42 | 14 |
| 2026-10-31 | `651df9c` | Tally 7.8: readable chart labels on phones | 3 | 33 | 20 |
| 2026-10-31 | `ce3f7c8` | Tally 7.7 (build 05ad098e4c9e) | 3 | 37 | 7 |
| 2026-10-31 | `150bb1f` | Tally 7.6 (build da51911bafe1) | 3 | 18 | 14 |
| 2026-10-31 | `72f586a` | Fasting note: log what you eat; only nothing counts as 0 (build 19c9b110631f) | 2 | 4 | 4 |
| 2026-10-31 | `89d1c60` | Fasting day is a mark, not a 0 log (build 11ad04b2b678) | 2 | 50 | 38 |
| 2026-10-31 | `bbb8953` | Tally 7.5 (build 25dc08013dc5) | 3 | 32 | 14 |
| 2026-10-31 | `bfa54b6` | Cardio sets (build ee93cd7eb31c) | 2 | 50 | 30 |
| 2026-10-31 | `17bf6f3` | Tally 7.4 (build d0c4707c50fe) | 3 | 58 | 26 |
| 2026-10-31 | `0dd49a5` | Tally 7.3 (build 1f3fd7ba9bf7) | 3 | 56 | 22 |
| 2026-10-31 | `0beb075` | Tally 7.2 (build 2163ef4da412) | 8 | 14 | 19 |
| 2026-10-31 | `e24bb45` | Support wording: no ads, no paywall (build 577e3dc344e8) | 3 | 6 | 6 |
| 2026-10-31 | `7c31c0d` | Tally 7.1 (build 2c89b7ae89a0) | 4 | 11 | 13 |
| 2026-10-31 | `eb9f33f` | Tally 7.0 (build a866ea8f46e1) | 2 | 90 | 5 |
| 2026-10-31 | `9ec75f8` | Stretches and cardio join the day plan, Guide and My Gym (build db1be788bf08) | 2 | 447 | 39 |
| 2026-10-31 | `e168bd8` | Tally 7.0 (build ec4c41e1c4e4) | 3 | 215 | 29 |
| 2026-10-30 | `538a056` | Tally 6.9 (build fb5fea8e43ba) | 3 | 9 | 9 |
| 2026-10-30 | `fecd27c` | Tally 6.8 (build 4f9c950bfe33) | 2 | 53 | 4 |
| 2026-10-30 | `8f958f9` | Own calorie target is respected by the weekly review (build 7d02c8422f56) | 3 | 12 | 10 |
| 2026-10-30 | `c9a4099` | Tally 6.7 (build 94cb560d381a) | 3 | 45 | 5 |
| 2026-10-30 | `daf85ee` | Support Tally card and README: new wording (build 8fc3c817810e) | 3 | 15 | 6 |
| 2026-10-30 | `5823011` | Tally 6.6 (build 053059750a72) | 5 | 40 | 32 |
| 2026-10-29 | `6fd05c0` | Tally 6.5 (build 214b90e6acb9) | 4 | 31 | 23 |
| 2026-10-29 | `471e076` | Tally 6.4 (build bbeb885dbb8e) | 3 | 8 | 8 |
| 2026-10-29 | `a0d71df` | Calorie target note; estimate counter matches the two-weigh-in rule (build add99f1ab5c3) | 2 | 7 | 6 |
| 2026-10-29 | `15617d5` | Tally 6.3 (build 03c436d85f8e) | 3 | 7 | 4 |
| 2026-10-29 | `6c403c0` | Install card back directly under Support Tally (build 7eb91dc79a1c) | 2 | 6 | 6 |
| 2026-10-29 | `a9ec06c` | Install card moves below Sync and Appearance (build 27cef733854c) | 2 | 6 | 6 |
| 2026-10-29 | `9f7340f` | Tally 6.2 (build 7eb91dc79a1c) | 3 | 17 | 17 |
| 2026-10-29 | `f9a8ca5` | Donate: Ko-fi for international, EasyDonate for Thailand (build 2e273551ecaa) | 2 | 11 | 13 |
| 2026-10-29 | `b6fe818` | Support Tally card with Ko-fi; Android opens outside links in the browser | 3 | 41 | 3 |
| 2026-10-29 | `2786311` | Tally 6.1 (build 4d22936bc884) | 7 | 72 | 7 |
| 2026-10-29 | `e39077f` | My Gym grouped by type; exercise lists A-Z (build 2e09d2cbc182) | 2 | 40 | 14 |
| 2026-10-29 | `1e2403c` | Tally 6.0 (build 0ab49a33006f) | 2 | 19 | 9 |
| 2026-10-29 | `88dd74a` | Tally 5.9 (build 1e528496a16d) | 3 | 35 | 13 |
| 2026-10-29 | `5951079` | Rep ranges renamed: Power 3-6, Muscle 6-8 (build 944ef6bd7501) | 2 | 7 | 7 |
| 2026-10-29 | `6ea4d89` | Rep ranges renamed: Heavy 3-6, Build 6-8 (build 7e53578862b0) | 2 | 7 | 7 |
| 2026-10-29 | `ae0d895` | Rep ranges: Strength 3-6, Strength 6-8, Endurance 15-20 (build 96ecc0a43f4c) | 2 | 9 | 9 |
| 2026-10-29 | `8001cf9` | Library: 592 movements, 48 kinds of equipment (build 27f615772412) | 2 | 502 | 8 |
| 2026-10-29 | `fe1a498` | Library: 355 movements with bodyweight levels (build 89f9d1cbd489) | 2 | 658 | 44 |
| 2026-10-29 | `144df80` | Calorie window: 91 days, not 90 (build cfeb0939f219) | 2 | 7 | 7 |
| 2026-10-29 | `ec92189` | Calorie window: 14 / 28 / 90 days (build f1c4aacc076c) | 2 | 9 | 11 |
| 2026-10-29 | `56fb5dd` | Tally 5.8 (build 174997a922ab) | 3 | 74 | 138 |
| 2026-10-28 | `1854d36` | Tally 5.7 (build 05413711c00d) | 3 | 63 | 14 |
| 2026-10-28 | `e25812e` | Release workflow: version optional | 1 | 4 | 2 |
| 2026-10-28 | `68272d5` | Release workflow: named errors | 1 | 13 | 5 |
| 2026-10-28 | `5b41ee5` | Tally 5.6 (build 3b6f1e5e398f) | 27 | 899 | 4 |
| 2026-10-14 | `e1e6d37` | Tally 5.5 (build f689fa4f4444) | 2 | 455 | 943 |
| 2026-10-13 | `66f919f` | Tally 5.4 (build 6022cf10ac03) | 2 | 414 | 509 |
| 2026-10-13 | `a2a40ee` | Update 8ecda09 | 2 | 12 | 6 |
| 2026-10-13 | `8ecda09` | Update 58ad226 | 4 | 211 | 774 |
| 2026-10-12 | `58ad226` | Update b119425 | 2 | 19 | 13 |
| 2026-10-12 | `b119425` | Update 1449982 | 2 | 739 | 17 |
| 2026-10-12 | `1449982` | Update 0b1ef0a | 1 | 6 | 1 |
| 2026-10-12 | `0b1ef0a` | Update 99d8cf8 | 2 | 332 | 21 |
| 2026-09-17 | `99d8cf8` | Update 109c77f | 2 | 119 | 6 |
| 2026-08-22 | `109c77f` | Update 02c494a | 2 | 16 | 8 |
| 2026-08-21 | `02c494a` | Update 7c25a06 | 2 | 50 | 25 |
| 2026-08-21 | `7c25a06` | Update 248fd6d | 2 | 36 | 37 |
| 2026-08-21 | `248fd6d` | Update 724d4f4 | 3 | 79 | 55 |
| 2026-08-21 | `724d4f4` | Update 81cf848 | 2 | 95 | 7 |
| 2026-08-21 | `81cf848` | Pin line endings so a rebuild diffs cleanly on Windows | 1 | 3 | 0 |
| 2026-08-21 | `f26d8e7` | Tally web app — installable, offline, English and Thai | 12 | 4788 | 0 |

Commits below sit only on side branches. Many are the original steps of a pull request that was squashed into one commit on the main branch, so they aren't necessarily lost work.

### Commits only on side branches (1)

| Date | Commit | What | Files | Lines added | Lines removed |
|---|---|---|---|---|---|
| 2026-10-28 | `7494845` | Tally 5.6 (build b74e4f7f8b72) | 2 | 62 | 13 |
