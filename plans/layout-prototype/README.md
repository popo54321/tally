# How the new layout prototype is made

**Built into the app in 11.0.** This is a record. `build.mjs` needs the 10.5 source (commit 3bf5d57), not today's.

It is the real app with its cards placed differently. The build works on a copy of `src/`, so the app itself doesn't change.

- `layout.js` and `layout.css`: which card sits on which tab, for the phone and for the computer, and the closer spacing.
- `build.mjs`: joins them to the app. The few small edits it makes to the copy are listed in it.
- `sample.js`: made-up data from the test files, moved to end today. Nothing typed is kept.
- `preview.mjs`: a page to try the current build on, with the same made-up data.
- `frame.html`: the bar that switches between the new layout and today's, phone and computer, and with or without data.

From this folder, after `npm ci` at the top: `node build.mjs ../.. <folder>`.

The checks need Playwright and a Chromium browser. Each takes that same folder:

- `check-inventory.mjs`: every control and every line of text in today's app has to be in the new layout too.
- `check-press.mjs`: presses every button on every tab. Add `phone` or `desk`, then `new` for an empty app.
- `check-flow.mjs`: saving, jumps between tabs, the rest timer, the tour, small screens and very large text.
