# Install demo references

Captured 2026-12-05 by the engineer, iOS Simulator (iPhone 17, iOS 27.1 runtime, 402 x 874 pt), Safari on **public https://gardnr.fit, signed out**. No account, nothing typed, no local stack. Resized to 900 px tall. The simulator's appearance was set to dark for the dark set and restored to light afterwards.

| File | What it shows | Drawn as |
|---|---|---|
| `ref-ios-safari.png` | Safari's iOS 27 floating bar: back, page menu + `gardnr.fit` + reload, tabs | `SafariBar` (installFrames.jsx) |
| `ref-ios-safari-menu.png` | The page menu (Share is inside it on iOS 27) | `.lp-w-menu`, step 2 first beat |
| `ref-ios-share-sheet.png` | The share sheet as it opens (app icons row: not drawn) | not drawn |
| `ref-ios-share-sheet-more.png` | The sheet after View More: action circles and lists, with Add to Home Screen | `.lp-w-share`, drawn scrolled to its lists |
| `ref-ios-add-sheet.png` | Add to Home Screen, dark (keyboard up) | `.lp-w-add`, keyboard not drawn |
| `ref-ios-add-sheet-light.png` | Add to Home Screen, light, keyboard down | layout of `.lp-w-add` |
| `ref-ios-home-screen.png` | Home Screen with the Gardnr icon added | `HomePhone`; only Gardnr drawn, no Apple app icons, plain dark wallpaper |
| `ref-standalone-signin.png` | The launched Home Screen app, dark: the real sign-in | `SignIn` (installFrames.jsx) |
| `ref-standalone-signin-light.png` | Same, light | cross-check |

Finding that changes the words: on iOS 27.1, Share sits in Safari's page menu, and Add to Home Screen sits behind View More in the share sheet. "Share › Add to Home Screen › Add" (setupGuideCopy.js:33) is still the path, but it is more than three taps. See team-log 2026-12-05 (engineer).
