# How the redesign prototype is made

**Po turned this version down on 28 December 2026.** The current one is in [layout-prototype](../layout-prototype/README.md).

- `logic.js`: what the buttons do, shared by the phone and the computer.
- `build.py`: the phone and computer layouts, and the list of pages. Run it from this folder with `mkdir -p project && python3 build.py`. It writes the pages into `project/`, which isn't kept here.
- `extra.py`: the other two looks, and the "Where everything went" page.

These match the prototype as saved on 28 December 2026, after the eight fixes in `../redesign.md`. If Po has changed the prototype by hand since, keep his changes.
