# PlotForks

There are four endings on this ferry. Why can the reader only reach three?

[简体中文](README.zh-CN.md)  ·  [Give the cove a door ↗](https://lttlin.github.io/PlotForks/)

![Branching story playtester](docs/preview.png)

<details>
<summary>View the worked example</summary>

![The ferry route from the deck to sunrise, with a control for restoring the storm ending](docs/practice.png)

</details>

## Give the cove a door

1. Choose **English** and load **Example**. Under **Story checks**, select **Line 9 Secret cove** to highlight the isolated scene in the editor.
2. Select **Deck** on the map. Append `, Secret cove` to the end of that line. The warning clears and the reachable count rises from 3/4 to 4/4.
3. Under **Shortest route**, choose **Secret cove**. Press **Next step** three times to go from Last ferry through Board and Deck to the cove. The red lines trace the choices you actually made.

Select a name **on the route** to play up to that scene. **Back** retraces one choice, even in a loop. **Restart** returns to the start. Changing the target previews another route without moving you. If you took a different branch or reached the ending, **Replay from start** takes you back to the first scene.

Use Tab to move between controls. Enter or Space activates a button or map scene. A map scene or warning selects its source line. A missing choice points to the line that references it, even when multiple scenes use the same missing name.

## Take a different branch

1. Restart the ferry example. Choose **Board**, **Deck**, then **Storm**. The **Playthrough** records each visit, starting at step 0. A loop gives the same scene a new step each time.
2. Select **2 Deck** in the playthrough and choose **Sunrise**. The map and record now follow the new branch. The shortest route to Sunrise still goes through Cabin.
3. Use **Copy route** or **Download route** to share the current walk. Select **Restore route to Storm** to recover the previous walk. The page keeps one backup until you retrace it, rewind again or load an example.

Use Left and Right to move between earlier steps, Home and End to reach the first or last available one, and Enter or Space to rewind. The highlighted step is your current scene.

Both route actions produce the same UTF-8 text. The download is `plot-forks-route.txt`. If the clipboard is unavailable, copy the selected text by hand. The route includes the choice count, outcome and each transition, even if you are still playing.

```text
PlotForks · Playthrough
3 choices · The end

0. Last ferry
1. Last ferry → Board
2. Board → Deck
3. Deck → Sunrise
```

## Write and check a story

Write one scene per line. The first nonblank line is the start. Use `→`, `->` or `－＞` before choices and separate them with `,`, `，` or `、`. Repeated choices count once. A scene with no choices is an ending. Use up to 32 unique names, 42 characters per name and 5,000 characters in the editor.

```text
A → B, Home
B -> A，C
C → C
Home
```

Here B can return to A and reach Home. C has no way out. Change its line to `C → C, Home` to keep the loop and give readers an exit. If a destination is undefined, correct its name or add its scene on a new line. Undefined choices stay disabled during play.

The editor searches from the start in breadth-first order. Each reachable ending gets one shortest route, measured in choices. Ties follow the order of choices on the page. A starting scene that is itself an ending takes zero choices. A reverse search from all endings finds reachable scenes with no way to finish.

When an edit breaks a link, a note below the editor shows where your route now stops. Only the valid steps appear on the map and in exports. A syntax error pauses play and export. Repair the text before moving again to recover the original route. Changing the start puts you at the new first scene. Loading an example asks before replacing a custom draft.

## Run locally

Double-click `index.html` or open it in a browser. No installation, server or network connection is needed. Stories and playthroughs stay in the current page. **Story file** downloads the source separately as `plot-forks.txt`. Paste that text back later to continue writing. Save before closing or reloading.

The interface supports English, Simplified Chinese, Traditional Chinese, Japanese, Korean and Spanish. **Auto** follows your browser's language preferences and falls back to English. Explicit Chinese script tags take precedence over region. Hong Kong, Macao and Taiwan default to Traditional Chinese. Only a manual language choice is saved in browser storage (`plotforks.language.v1`), when available. Auto clears it. Changing languages keeps your text and progress. Load **Example** to see the sample in the new language.

With Node.js 22 or newer, run `npm test` for syntax, graph, playthrough, export and language tests. Run `npm run build` to copy the static app into `dist/`. No packages are required.

For optional keyboard and layout checks, run `node tests/browser/smoke.mjs /path/to/chromium` from the project root, substituting a local Chrome or Chromium executable. It opens the local page headlessly, uses a temporary profile under `output/` and removes the profile on exit.

Inspiration · [tt-a1i/archify](https://github.com/tt-a1i/archify). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/plotforks/) · [MIT](LICENSE)
