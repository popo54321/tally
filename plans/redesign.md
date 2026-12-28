# Job 1: a layout that is shorter and easier to follow

**Asked for by Po, 28 December 2026.** "One constant comment that I get from Tally is that it looks super complicated, hard to understand, hard to start." And: "Don't do anything yet other than give me the prototype of the design."

**The first prototype was turned down the same day.** Po: "No, this is all look worse than the original design. You simplify too much and our complex system turn to something shallow. I even see missing detail here and there. Use the same design, keep everything and trying to make the layout less complex or less dragging long and long. But also don't remove any feature."

So the paper logbook and the other two looks, the four places instead of six, and the four questions that went with them are all dropped. Their files are still in [redesign-prototype](redesign-prototype/README.md), only as a record.

## The second prototype

- **Working version:** https://claude.ai/artifact/92pVo5zJDPX6aCqtZHCYDq (private to Po). A bar at the top switches between the new layout and today's, phone and computer, and an app with data or an empty one.
- **Pictures of every page, today and new:** https://claude.ai/artifact/CtsuwoSDhZ1Vp8hZT5eHp7 (private to Po).
- **Files:** [layout-prototype](layout-prototype/README.md). It is the real app with its cards placed differently, so every button works.

Same colours, type, cards and wording, and the same six pages. What changes:

- **Each page is split into tabs**, and each tab does one job. On the phone:

| Page | Tabs |
|---|---|
| Body | Log, Trends, Calories, Protein & me |
| Workout | Sets, Stretch, Cardio, Progress, Strength, Plan |
| Guide | This week, Suggested, By muscle, Cardio |
| My Gym | Weights, Machines, Benches, Small kit, Cardio |
| Settings | App, Backup, Look, Numbers, About |
| History | no tabs |

- **The top is shorter.** On the phone the six pages sit along the bottom, and the week is one row of seven boxes with the picked day's lifts written out under it. "Whole week" opens today's boxes.
- **Boxes sit side by side** where they fit: weight and height, energy and protein, three measurements to a row.
- **Long explanations fold** under a title that says what is inside, such as "How a fasting day counts". The words haven't changed.
- **Long lists start short on the phone:** 12 exercises and "Show all", and 14 days of history at a time.
- **Save stays in reach** on the phone while you fill in the card.
- **The computer has its own layout** in two columns: what you write on the left, what goes with it on the right.

Length in pixels with the sample data. For the new layout it is the longest tab:

| Page | Phone today | Phone new | Computer today | Computer new |
|---|---|---|---|---|
| Body | 7,014 | 1,771 | 4,554 | 1,406 |
| Workout | 9,444 | 1,954 | 6,720 | 1,655 |
| Guide | 6,769 | 1,793 | 5,646 | 1,474 |
| My Gym | 3,331 | 1,453 | 1,766 | 1,449 |
| Settings | 9,301 | 2,582 (the About letter) | 5,851 | 1,338 |
| History | 5,075 | 1,689 | 4,540 | 1,088 |

**Checked:** all 494 controls and about 1,100 lines of text in today's app are in the new layout, on phone and computer, with data and empty. Every button was pressed. Saving, the rest timer, the 20-step tour, and screens from 360 to 1,920 pixels wide were tried, with very large text, and all five colour presets.
**Not checked:** a real phone, a screen reader and the Android app.

## Built in 11.0

Po, 28 December 2026: "Yes! this is what I talking about. Build this new redesign." It lives in `src/ui/layout.ts` and `src/styles/layout.css`. `tests/layout.mjs` does the checks above on the real app. Two changes from the prototype: Guide has a Stretching tab for the Stretching Journey, and My Gym has a Stretch tab for stretching kit.

The files in `layout-prototype/` build from the 10.5 source, not from 11.0. They are kept as a record.
