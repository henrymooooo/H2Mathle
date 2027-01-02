# H2 Mathle

An offline-first daily practice web app for Singapore A-Level H2 Mathematics (9758) prelim questions. It runs as plain HTML, CSS, and JavaScript with no build step, keeps your progress in local browser storage, and uses an optional Cloudflare Worker on the live site for usage statistics and daily solver ranks.

Live app: https://www.h2mathle.com

[![H2 Mathle launch video: two H2 Math prelim questions, every day](https://raw.githubusercontent.com/henrymooooo/H2Mathle/screenshots/launch.gif)](https://www.h2mathle.com)

![H2 Mathle screenshot](https://raw.githubusercontent.com/henrymooooo/H2Mathle/screenshots/screenshot.png)

## Features

Daily practice resets at 6:00 AM SGT and gives 1 Pure and 1 Statistics question from a bank of 771 questions (554 Pure, 217 Statistics). Questions follow a deterministic daily cycle, so everyone gets the same questions on a given day with no repeats until a full cycle finishes.

The Calendar tab tracks daily completion (`0/2`), streaks, and monthly history using `Done`, `Partially Complete`, and `Incomplete` states so finishing a question still counts even if you got parts wrong. You can also export and restore your progress as a `.json` file.

For typing answers, the app uses a WYSIWYG math input styled with Computer Modern (`KaTeX_Main` and `KaTeX_Math`), an inline SVG radical while typing, and full KaTeX rendering once you click away or submit. It supports keyboard shortcuts (`sqrt`, `pi`, `pm`, `theta`, `arctan`, `^`, `/`) and a math keypad with inverse trig buttons (`sin⁻¹`, `cos⁻¹`, `tan⁻¹`). The built-in offline grader checks exact forms, 3 s.f. (and accurate 4+ s.f.), decimal places, complex numbers, lists, tuples, algebraic expressions (including inverse and reciprocal trig), and antiderivatives (`+ c`), with a MathML fallback if KaTeX fails to load.

Use the flag beside a question part to save it to your Study Log. On a touchscreen, the flag is always visible. With a mouse or keyboard, hover over the pin or tab to the flag to reveal it. In the Study Log tab, an expandable Flagged Questions panel at the top lists your flagged questions with topic labels, sorting (`Date: Newest`, `Date: Oldest`, `Topic`, `School`), and quick unflagging. Opening a question from this panel starts Focus Mode, which greys out unflagged parts with their reference answers shown so the preamble and flagged parts stand out.

Below the flagged panel, the Study Log lets you keep multiple reflection entries per question, tag each entry to a specific part (`All`, `(a)`, `(b)`, and so on), and label errors (`GC Error`, `Algebra Slip`, `Conceptual Gap`, etc.). Notes support inline `$...$` and display `$$...$$` LaTeX with automatic `$` pairing, live preview while typing, and inline editing or deletion directly from the Study Log tab.

The Practice tab organizes the bank into 18 Syllabus 9758 topics grouped under Pure Mathematics and Probability & Statistics. You can filter by topic, school, and status (`Unseen`, `Missed`, `Solved`), or jump straight to any question, and changing a filter rolls a random matching question automatically. A two-step `Mark as Solved` confirmation tracks your progress per topic with a live solved counter, saved locally and included in JSON backups. If a question overlaps with the daily cycle, Practice notes when it appeared as a daily question, and the Daily tabs note when you have already marked it solved in Practice.

Practice also includes a Visual labs section for six topics that are easier to see on a diagram: Integration (area and volumes of revolution), 3D vectors (perpendiculars and planes), Argand diagrams, Graphs, Functions (inverses and composites), and Normal and hypothesis tests. Each lab uses general curves or vectors with sliders so you can see how the method behaves, then pairs that with a prelim question from the bank. The lab scripts load only when you open a lab and are cached for offline use.

A few extra study tools stay hidden until you open them:

- MF27 (`M`): searchable formula reference drawer.
- Calculator (`C`): built-in graphing calculator drawer with five tabs: Stats (Normal CDF, `invNorm`, Binomial, 1-sample Z-Test and T-Test, 1-Var stats, and `LinReg` with non-linear transforms), Calc (scientific tape with `nCr`, `nPr`, `!`, `Ans`, and `RAD`/`DEG`), Solve (2x2 to 4x4 simultaneous equations and degree 2 to 4 real or complex polynomial roots), Calculus (`fnInt` and `nDeriv`), and Graph (interactive `Y1`/`Y2` plotter with trace, Zeros, and Intersect).
- Whiteboard (`W`): draw with vector strokes, erase whole strokes, pan (`Space+drag`, middle-click, or two-finger drag), zoom, toggle the grid, undo with `Ctrl+Z`, and pin question parts.
- Ask (`A`) lets you preview and copy a prompt to paste into Gemini. Pin parts to focus on them. Hint and Key concept leave out official solutions. Explain includes them, and Check my working also includes answers you typed into the question.
- Stopwatch: optional per-question timer in the question header.

## Project structure

- `index.html`: app shell and drawers.
- `vendor/`: KaTeX 0.16.11 (MIT) and the Newsreader and Source Serif 4 fonts (OFL), with their licences.
- `src-tauri/`, `scripts/build-desktop.mjs`: the Windows app and the script that collects the web files for it.
- `styles.css`: Exam Folio Prussian Navy styling, 20px graph-grid paper backdrop, responsive rail layout, math-field styling, and drawer styles.
- `app.js`: WYSIWYG math field, offline grader, daily scheduler, Practice tracking, Study Log, Whiteboard, and Ask drawer.
- `gc.js`: standalone built-in calculator engine and drawer (distributions, hypothesis tests, regression, linear and polynomial solvers, numerical calculus, and graph canvas).
- `labs/*.js`: lazy-loaded visual lab modules (`shared.js`, `integration.js`, `vectors.js`, `complex.js`, `graphs.js`, `functions.js`, `stats.js`) for the Practice tab.
- `questions.js`: question registry (`window.registerQuestions`).
- `banks/manifest.js`, `banks/2025/*.js`, and `banks/2026/*.js`: 2025 and 2026 JC prelim question banks (68 papers, 771 questions).
- `PROMPT-GUIDE.MD`: LLM prompt template for converting past-paper PDFs into question bank `.js` files.
- `sw.js`: network-first Service Worker with offline cache fallback.
- `tests/math.test.js`: automated Node test suite for the math evaluator, grader, calculator, escaping, and question bank self-check.
- `worker/worker.js` and `worker/schema.sql`: Cloudflare Worker and D1 schema for usage statistics, solver ranks and private owner sync.

## Adding question banks

1. Give an LLM the instructions in [PROMPT-GUIDE.MD](PROMPT-GUIDE.MD) along with your past-paper PDF to convert the questions into the `.js` format used in `banks/`.
2. Save the generated file under `banks/<year>/` (for example, `banks/2026/my-paper.js`).
3. Add the new file path to `banks/manifest.js` so `loadBankScripts()` loads it automatically.

## Usage

To use H2 Mathle offline, open the live site once and click `Install app` at the bottom of the page (Chrome or Edge). On iPhone or iPad, use Safari's Share menu and choose `Add to Home Screen`.

You can also open `index.html` directly in a browser, or host the folder over HTTP/HTTPS (such as GitHub Pages, Cloudflare Pages, or Netlify) to enable Service Worker offline caching. KaTeX and the fonts are included in `vendor/`, so none of this needs a CDN. One exception: copying a question as an image from a `file://` page still fetches the KaTeX fonts from jsDelivr.

### Windows app

Download it from the [latest release](https://github.com/henrymooooo/H2Mathle/releases/latest).

`src-tauri/` wraps the same files in a [Tauri](https://tauri.app) app. The `Windows App` workflow builds `H2Mathle-setup.exe`, an installer. Run the workflow from the Actions tab to get it as a build artifact, or push a tag such as `v1.0.0` to publish it as a GitHub release.

The installer is not code-signed, so Windows SmartScreen warns on first launch (`More info`, then `Run anyway`). The Windows app keeps its progress separately from the website; move it across with the backup export on the Calendar tab. It sends no usage statistics, and new questions arrive only with a new build.

To build locally, install Rust with the MSVC toolchain and the Visual Studio C++ build tools, then run `npx @tauri-apps/cli@2.13.1 build`.

On a phone, MF27, Calculator, Whiteboard and Ask open full screen. Tap the handle at the top to see the question above the tool. Tap again to return to full screen. You can also drag the handle or header to resize the tool, or swipe down to close it.

The app follows your device's reduced motion setting. When it's on, drawers open without sliding, the calendar switches months in place, and the keypad and worked solutions expand or collapse immediately.

### Keyboard shortcuts

- `1` to `5`: switch tabs (`Pure`, `Statistics`, `Practice`, `Calendar`, `Study Log`)
- `M`: toggle MF27 reference
- `C`: toggle Calculator
- `W`: toggle Whiteboard
- `A`: toggle Ask drawer
- `J` and `K`: move to the next or previous question part
- `F` and `P`: flag or pin the current part
- `B`: bookmark or unbookmark the question
- `?`: show shortcuts, also available in the footer
- `Esc`: close open drawer

## Notes

The browser saves progress, notes, flags and bookmarks in IndexedDB. On the first visit after the upgrade, the app copies existing progress from `localStorage` and keeps the original as a backup. Export a fresh JSON backup from Calendar before clearing site data. Older JSON backups still work.

Only the site owner can enable private sync. The first authenticated request copies the original D1 snapshot into separate records for study days, notes, practice results and bookmarks. Later syncs transfer changes since the last saved version, including deletions.

The hosted site sends usage data to `api.h2mathle.com`. A random browser ID resets at 6 AM Singapore time. The Worker hashes it for the study day, falling back to the IP address and browser information for older clients or when browser storage is unavailable. The analytics database stores the hash, visit times, referring site, country, device type, question IDs, modes, results, part counts, checks, reveals, elapsed time and solver ranks. It also counts tab visits, tool use and study actions. It stores no raw IP addresses, answer text or notes. Analytics records have no automatic expiry.

FormSubmit receives feedback messages, optional reply addresses, page URLs, tabs and question IDs.

## License

The application code is licensed under the [GNU AGPLv3](LICENSE). You can use or modify it as long as you give credit and release any modified or hosted version under the same license. This license covers the app code only; the prelim questions in `banks/` belong to their respective schools and are included for personal study. To request removal of specific content, open a GitHub issue or use the site's Feedback form.
