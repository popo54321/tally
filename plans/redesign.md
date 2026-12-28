# Job 1: a front end for people just starting

**Asked for by Po, 28 December 2026.** "One constant comment that I get from Tally is that it looks super complicated, hard to understand, hard to start." Use the design principles in the central working memory. "The back end, everything will work the same. I just want a new front end to make it easier for people who just starting out to using it." And: "Don't do anything yet other than give me the prototype of the design."

**The prototype:** https://claude.ai/artifact/CtsuwoSDhZ1Vp8hZT5eHp7 (private to Po). The files it is made from are in [redesign-prototype](redesign-prototype/README.md). It has clickable phone and computer layouts, three possible looks, and a page that gives every part of today's Tally its new place.

## What is wrong now

Measured in version 10.5 on a 390 × 844 phone screen, as a new user:

- A long welcome letter opens first, then a tour with up to 20 steps.
- The Body page has 71 things to press or fill in, and is over six screens long. Guide is almost 14 screens long.
- Six pages, seven day boxes and the date bar come before the first box to type in, which starts most of a screen down.
- Several labels need explaining: "Adaptive Calorie Target", "Mobility", "girth method".

## What the prototype suggests

These are suggestions. Po has not agreed to them yet.

- **One question to start:** "What do you want to write down?" Weight, Food, Workouts, Stretches, Cardio. The rest stays one tap away and nothing is locked.
- **Four places instead of six:** Today, Train, Progress, More. At the bottom on a phone, as tabs along the top on a computer.
- **Today is one line for each thing**, with one button on each line.
- **Progress gives the answer first** in a sentence, then the graph, then the details.
- **The look is a paper logbook.** Blue pen is what you wrote, black print is what Tally worked out, orange ≈ is an estimate. Finished sets are tally marks. The other two ideas are weight plates and a till receipt.
- **The computer has its own layout:** an open book, with writing on the left page and the answers on the right.
- Light and warm, with no dark mode by default.

## Still to do on the prototype

1. The start page has an empty gap at the left of each choice. Show a faint tally mark there.
2. Mark estimates box by box, as Tally does now. The prototype marks the whole day, and leaves an estimated weight blank.
3. A fasting day should belong to one day, not to every day.
4. Put the rest length beside the rest timer. It is at the bottom of the page now.
5. On the computer, "This week" says one workout is done when none is.
6. Show the short backup reminder on Today. The list of places promises it, but it isn't drawn.
7. The computer frames are about 60 pixels too short.
8. Press through every inner page on both layouts. Only the first screen of each version has been looked at.

## Questions for Po

1. Which look? Suggestion: the logbook.
2. Are Today, Train, Progress and More the right four places? Suggestion: yes.
3. Should a tick save a set at once, instead of a Save button at the end? Suggestion: yes, with undo.
4. What happens to people who already chose their own colours? Suggestion: they keep them, and new people get the new look.

## Building it, after a yes

- Keep every saved log, setting and backup readable.
- Check each control against the prototype's "Where everything went" page.
- The parts picked at the start need one new setting. It has to travel with backups.
- Many tests look for today's buttons. Change them with the screens. Don't weaken them.
