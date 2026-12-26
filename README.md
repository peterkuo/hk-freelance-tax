# HK Profits Tax vs PA (`hk-freelance-tax`)

**Live App**: https://peterkuo.github.io/hk-freelance-tax/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable tax comparison tool for Hong Kong (`HK` region only) unincorporated sole proprietors and freelancers. Compares **Two-Tier Profits Tax** (7.5% on first HK$2,000,000 / 15% excess) plus separate Salaries Tax against **Personal Assessment (PA)** (2%–17% progressive brackets capped at two-tier standard rates 15%/16% with personal allowances) under 2025/26 IRD rules.

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Based on Hong Kong IRD 2025/26 Year of Assessment constants (Two-Tier Profits Tax 7.5%/15%, PA progressive 2%/6%/10%/14%/17%, Two-Tier Standard Rate 15%/16%, Basic Allowance HK$132,000, Married HK$264,000, Child HK$120,000, SEP MPF 5% cap HK$18,000, and 2025/26 100% tax reduction capped at HK$3,000 per assessment case).

## Features

- **Instant Election Verdict**: Shows whether electing Personal Assessment saves tax or whether leaving Profits Tax separate saves thousands of HKD, along with effective tax rates and exact savings.
- **Crossover Point Finder**: Computes the exact business profit threshold where two-tier Profits Tax (7.5%) overtakes PA (17% marginal), adjusted dynamically for side salary, marital status, children, extra allowances, and MPF.
- **Interactive SVG Tax Curve**: Pure inline SVG comparing Separate vs. PA tax across profit levels with touch/click scrubbing and breakdown cells.
- **100% Local & Offline**: All inputs and settings stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Traditional Chinese (`zh-TW` / `zh-HK`) and English (`en`) UI per `(A)`-class region-specific rules (`HK`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/hk-freelance-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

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
