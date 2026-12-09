# Tools

`playtest.sh` is the one-command check. From the repo root:

```bash
tools/playtest.sh
```

It runs the unit tests, then plays the whole day in Chromium at phone and tablet sizes (390×844, 844×390, 820×1180, 1180×820, 1024×1366). Screenshots are saved in `docs/screenshots/playtest/`.

The monkey test is separate, because it taps for a few minutes:

```bash
npm run monkey
```

Playwright has to be installed once (`npx playwright install chromium`) before the browser pass.
