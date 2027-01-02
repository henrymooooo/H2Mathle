<div align="center">

<a href="https://www.h2mathle.com"><img src="favicon.svg" width="88" alt="H2 Mathle logo"></a>

# H2 Mathle

Daily practice for Singapore A-Level H2 Mathematics (9758), using real JC prelim questions.

[![Tests](https://github.com/henrymooooo/H2Mathle/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/henrymooooo/H2Mathle/actions/workflows/test.yml) [![Latest release](https://img.shields.io/github/v/release/henrymooooo/H2Mathle?color=1e3a5f)](https://github.com/henrymooooo/H2Mathle/releases/latest) [![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-1e3a5f)](LICENSE) [![771 questions](https://img.shields.io/badge/questions-771-2c6e4f)](#adding-question-banks)

**[Open the app](https://www.h2mathle.com)** · [Windows download](https://github.com/henrymooooo/H2Mathle/releases/latest) · [Features](#features) · [Shortcuts](#keyboard-shortcuts) · [Report a problem](https://github.com/henrymooooo/H2Mathle/issues)

[![H2 Mathle launch video: two H2 Math prelim questions, every day](https://raw.githubusercontent.com/henrymooooo/H2Mathle/screenshots/launch.gif)](https://www.h2mathle.com)

</div>

H2 Mathle gives you one Pure and one Statistics question a day, checks your answers offline and keeps your progress in your browser. It's plain HTML, CSS and JavaScript with no build step. The live site also uses an optional Cloudflare Worker for usage statistics and daily solver ranks.

## Contents

- **[Features](#features)**: [Daily questions](#daily-questions) · [Answer checking](#answer-checking) · [Practice by topic](#practice-by-topic) · [Visual labs](#visual-labs) · [Study Log](#study-log) · [Study tools](#study-tools)
- **[Getting started](#getting-started)**: [Install from the browser](#install-from-the-browser) · [Windows app](#windows-app) · [Run it yourself](#run-it-yourself)
- **[Keyboard shortcuts](#keyboard-shortcuts)**
- **[Phones and reduced motion](#phones-and-reduced-motion)**
- **[Development](#development)**: [Project structure](#project-structure) · [Tests](#tests) · [Building the Windows app](#building-the-windows-app) · [Adding question banks](#adding-question-banks)
- **[Data and privacy](#data-and-privacy)**
- **[License](#license)**

## Features

![H2 Mathle screenshot](https://raw.githubusercontent.com/henrymooooo/H2Mathle/screenshots/screenshot.png)

### Daily questions

New questions arrive at 6:00 AM SGT: 1 Pure and 1 Statistics, from a bank of 771 (554 Pure, 217 Statistics). Everyone gets the same questions on a given day, and nothing repeats until the full cycle finishes.

The Calendar tab tracks daily completion (`0/2`), streaks and monthly history. Each day is `Done`, `Partially Complete` or `Incomplete`, so finishing a question still counts even if you got parts wrong. You can export and restore your progress as a `.json` file.

### Answer checking

Answers go into a WYSIWYG math input, which shows fractions, powers and roots as you type and renders fully with KaTeX once you click away or submit. Type shortcuts (`sqrt`, `pi`, `pm`, `theta`, `arctan`, `^`, `/`) or use the math keypad, which has inverse trig buttons (`sin⁻¹`, `cos⁻¹`, `tan⁻¹`).

The built-in grader works offline and accepts:

- exact forms, 3 s.f. (and accurate 4+ s.f.) and decimal places
- complex numbers, lists and tuples
- algebraic expressions, including inverse and reciprocal trig
- antiderivatives (`+ c`)

If KaTeX fails to load, the app falls back to MathML.

### Practice by topic

The Practice tab sorts the bank into 18 Syllabus 9758 topics under Pure Mathematics and Probability & Statistics. Filter by topic, school or status (`Unseen`, `Missed`, `Solved`), or jump straight to any question. Changing a filter rolls a random matching question.

`Mark as Solved` asks you to confirm, then updates a solved counter for each topic. This is saved locally and included in JSON backups. Practice also tells you when a question has appeared as a daily question, and the Daily tabs tell you when you've already solved one in Practice.

### Visual labs

Six topics are easier to see on a diagram, so Practice has a lab for each:

| Lab | What it covers |
| --- | --- |
| Integration | Area and volumes of revolution |
| 3D vectors | Perpendiculars and planes |
| Argand diagrams | Complex numbers |
| Graphs | Graphs and transformations |
| Functions | Inverses and composites |
| Normal and hypothesis tests | Normal distribution, sampling and CLT, hypothesis testing |

Each lab has general curves or vectors with sliders, followed by a prelim question from the bank. Lab scripts load only when you open a lab and are cached for offline use.

### Study Log

Use the flag beside a question part to save it to your Study Log. On a touchscreen the flag is always visible. With a mouse or keyboard, hover over the pin or tab to the flag to reveal it.

The Flagged Questions panel lists what you've saved, with topic labels, sorting (`Date: Newest`, `Date: Oldest`, `Topic`, `School`) and quick unflagging. Opening a question from there starts Focus Mode, which greys out the unflagged parts and shows their reference answers, so the preamble and flagged parts stand out.

You can keep several reflection entries per question, tag each to a part (`All`, `(a)`, `(b)` and so on) and label the error (`GC Error`, `Algebra Slip`, `Conceptual Gap`, etc.). Notes support inline `$...$` and display `$$...$$` LaTeX with automatic `$` pairing and a live preview. Edit or delete them directly in the Study Log tab.

### Study tools

These stay hidden until you open them:

| Tool | Key | What it does |
| --- | :---: | --- |
| MF27 | `M` | Searchable formula reference |
| Calculator | `C` | Graphing calculator with five tabs, listed below |
| Whiteboard | `W` | Draw, erase whole strokes, pan (`Space+drag`, middle-click or two-finger drag), zoom, toggle the grid, undo with `Ctrl+Z` and pin question parts |
| Ask | `A` | Previews a prompt you can copy into Gemini. Pin parts to focus on them |
| Stopwatch | | Optional timer for each question, in the question header |

In Ask, Hint and Key concept leave out the official solutions. Explain includes them, and Check my working also includes the answers you typed.

<details>
<summary><strong>What the calculator can do</strong></summary>

| Tab | Functions |
| --- | --- |
| Stats | Normal CDF, `invNorm`, Binomial, 1-sample Z-Test and T-Test, 1-Var stats, and `LinReg` with non-linear transforms |
| Calc | Scientific tape with `nCr`, `nPr`, `!`, `Ans`, and `RAD`/`DEG` |
| Solve | 2x2 to 4x4 simultaneous equations, and real or complex roots of polynomials of degree 2 to 4 |
| Calculus | `fnInt` and `nDeriv` |
| Graph | Interactive `Y1`/`Y2` plotter with trace, Zeros, and Intersect |

</details>

## Getting started

The quickest way is to open [h2mathle.com](https://www.h2mathle.com).

### Install from the browser

To use H2 Mathle offline, open the live site once, then:

- **Chrome or Edge:** click `Install app` at the bottom of the page.
- **iPhone or iPad:** use Safari's Share menu and choose `Add to Home Screen`.

### Windows app

Download the installer from the [latest release](https://github.com/henrymooooo/H2Mathle/releases/latest).

> [!NOTE]
> The installer is not code-signed, so Windows SmartScreen warns on first launch. Choose `More info`, then `Run anyway`.

The Windows app keeps its progress separately from the website. Move it across with the backup export on the Calendar tab. The app sends no usage statistics, and new questions arrive only with a new build.

### Run it yourself

Open `index.html` directly in a browser, or host the folder over HTTP/HTTPS (such as GitHub Pages, Cloudflare Pages, or Netlify) to enable Service Worker offline caching.

KaTeX and the fonts are included in `vendor/`, so none of this needs a CDN. One exception: copying a question as an image from a `file://` page still fetches the KaTeX fonts from jsDelivr.

## Keyboard shortcuts

| Key | Action |
| :---: | --- |
| `1` to `5` | Switch tabs (`Pure`, `Statistics`, `Practice`, `Calendar`, `Study Log`) |
| `M` | Toggle MF27 reference |
| `C` | Toggle Calculator |
| `W` | Toggle Whiteboard |
| `A` | Toggle Ask drawer |
| `J` / `K` | Next / previous question part |
| `F` / `P` | Flag / pin the current part |
| `B` | Bookmark or unbookmark the question |
| `?` | Show shortcuts, also available in the footer |
| `Esc` | Close open drawer |

## Phones and reduced motion

On a phone, MF27, Calculator, Whiteboard and Ask open full screen. Tap the handle at the top to see the question above the tool, and tap again to return to full screen. You can also drag the handle or header to resize the tool, or swipe down to close it.

The app follows your device's reduced motion setting. When it's on, drawers open without sliding, the calendar switches months in place, and the keypad and worked solutions expand or collapse immediately.

## Development

### Project structure

| Path | Contents |
| --- | --- |
| `index.html` | App shell and drawers |
| `styles.css` | Prussian navy theme, 20px graph-grid backdrop, responsive layout, math-field and drawer styles |
| `app.js` | Math field, offline grader, daily scheduler, Practice tracking, Study Log, Whiteboard and Ask drawer |
| `gc.js` | Calculator engine and drawer |
| `labs/*.js` | Visual labs, loaded when opened |
| `questions.js` | Question registry (`window.registerQuestions`) |
| `banks/` | `manifest.js` plus the 2025 and 2026 JC prelim question banks (68 papers, 771 questions) |
| `sw.js` | Network-first Service Worker with offline cache fallback |
| `worker/` | Cloudflare Worker and D1 schema for usage statistics, solver ranks and private owner sync |
| `tests/` | Node tests, including the math evaluator, grader, calculator, escaping and a question bank self-check |
| `src-tauri/`, `scripts/build-desktop.mjs` | The Windows app and the script that collects the web files for it |
| `vendor/` | KaTeX 0.16.11 (MIT) and the Newsreader and Source Serif 4 fonts (OFL), with their licences |
| `PROMPT-GUIDE.MD` | LLM prompt for converting past-paper PDFs into question bank `.js` files |

### Tests

```bash
npm test
```

### Building the Windows app

`src-tauri/` wraps the same web files in a [Tauri](https://tauri.app) app. To build it locally, install Rust with the MSVC toolchain and the Visual Studio C++ build tools, then run:

```bash
npx @tauri-apps/cli@2.13.1 build
```

The `Windows App` workflow builds the `H2Mathle-setup.exe` installer. Run it from the Actions tab to get a build artifact, or push a tag such as `v1.0.0` to publish a GitHub release.

### Adding question banks

1. Give an LLM the instructions in [PROMPT-GUIDE.MD](PROMPT-GUIDE.MD) along with your past-paper PDF to convert the questions into the `.js` format used in `banks/`.
2. Save the generated file under `banks/<year>/` (for example, `banks/2026/my-paper.js`).
3. Add the new file path to `banks/manifest.js` so `loadBankScripts()` loads it automatically.

## Data and privacy

**On your device.** The browser saves progress, notes, flags and bookmarks in IndexedDB. On the first visit after the upgrade, the app copies existing progress from `localStorage` and keeps the original as a backup. Export a fresh JSON backup from Calendar before clearing site data. Older JSON backups still work.

**On the live site.** The hosted site sends usage data to `api.h2mathle.com`. It stores no raw IP addresses, answer text or notes. Analytics records have no automatic expiry.

<details>
<summary><strong>What the usage data includes</strong></summary>

<br>

A random browser ID resets at 6 AM Singapore time. The Worker hashes it for the study day, falling back to the IP address and browser information for older clients or when browser storage is unavailable.

The analytics database stores the hash, visit times, referring site, country, device type, question IDs, modes, results, part counts, checks, reveals, elapsed time and solver ranks. It also counts tab visits, tool use and study actions.

</details>

**Feedback form.** FormSubmit receives feedback messages, optional reply addresses, page URLs, tabs and question IDs.

**Private sync.** Only the site owner can enable this. The first authenticated request copies the original D1 snapshot into separate records for study days, notes, practice results and bookmarks. Later syncs transfer changes since the last saved version, including deletions.

## License

The application code is licensed under the [GNU AGPLv3](LICENSE). You can use or modify it as long as you give credit and release any modified or hosted version under the same license.

This license covers the app code only. The prelim questions in `banks/` belong to their respective schools and are included for personal study. To request removal of specific content, [open a GitHub issue](https://github.com/henrymooooo/H2Mathle/issues) or use the site's Feedback form.
