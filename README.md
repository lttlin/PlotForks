# PlotForks

There are four endings on this ferry. Why can the reader only reach three?

[简体中文](README.zh-CN.md)  ·  [Give the cove a door ↗](https://lttlin.github.io/PlotForks/)

![Branching story playtester](docs/preview.png)

## Give the cove a door

1. Find Secret cove in the example. No choice points there.
2. Append a comma and Secret cove to the Deck line.
3. Choose Board, Deck and Secret cove. The warning disappears.

## Make an endless loop

Try A → B on one line and B → A on the next. Add a third ending C and link B to it.

The editor walks from the first scene to find unreachable choices. It also works backwards from every ending to spot a reachable loop with no exit.

### What counts as an ending?

A scene with no outgoing choices. The first named scene is the start. Up to 32 unique scene names. Download the plain text to keep writing later.

## Run and test

Open \`index.html\` directly in a browser. With Node.js 22 or newer, run \`npm test\` for the core logic and \`npm run build\` for a static copy in \`dist/\`. No package installation is needed.

Inspiration · [tt-a1i/archify](https://github.com/tt-a1i/archify). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/plotforks/) · [MIT](LICENSE)
