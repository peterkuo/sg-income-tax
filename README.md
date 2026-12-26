# SG IRAS Income Tax Calc (`sg-income-tax`)

**Live App**: https://peterkuo.github.io/sg-income-tax/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable personal income tax calculator for Singapore tax residents (`SG` region only). Computes IRAS resident progressive tax brackets (**0%–24%**) with Earned Income, Compulsory CPF, SRS, CPF Cash Top-Up (RSTU), NSman, Parent, and Child (QCR + WMCR) reliefs, enforcing Singapore's **$80,000 Personal Income Tax Relief Cap**.

> **Disclaimer**: For local estimation reference only — not official tax, CPF, or legal advice. Models IRAS YA 2025–2026 resident progressive brackets and relief constants. Confirm your official assessment on IRAS myTax Portal.

## Features

- **IRAS Progressive Brackets (0%–24%)**: Full 13-band tax table from `$0–$20,000` (0%) up to `> $1,000,000` (24%), showing chargeable amount and tax per band.
- **Auto Earned Income & Compulsory CPF**: Adjusts by residency (`Citizen / PR` vs `Foreigner`) and age tier (`<55`, `55–59`, `60–65`, `>65`), with CPF annual salary ceiling `$102,000` and YA 2025 vs YA 2026 senior rate toggle inside Help (`?`).
- **$80,000 Personal Relief Cap Tracker**: Visual progress bar and overflow indicator, plus a live **"Next $1,000 relief saves"** insight so you can immediately see whether adding SRS or CPF Cash Top-Up still saves tax or has hit the `$80,000` ceiling.
- **100% Local & Offline**: All inputs persist in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Simplified Chinese (`zh-CN` / `zh-SG`) UI per `(A)`-class Beta region rules (`SG`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-income-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
