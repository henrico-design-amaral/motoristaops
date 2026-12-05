## Current production status — 2026-12-05

**V2 is deployed and indexable.** The older noindex observation below is a historical preview snapshot and is superseded.

- Deploy workflow: `47455641160` — success.
- `https://www.motoristaops.com.br/v2/`: HTTP 200, self canonical `/v2/`, `index,follow`, unique title/H1, Open Graph/Twitter and Schema.org graph including `Organization`, `Person`, `WebSite`, `WebPage`, `Service` and `ImageObject`.
- OG image: `https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg`, HTTP 200.
- Sitemap root includes `/v2/`.
- `https://www.motoristaops.com.br/v2/404-release-check/`: HTTP 404 with custom page and `noindex,follow`.
- Deployment verification confirmed the homepage and dashboard remained unchanged by the isolated V2 upload.
- Search Console indexation is not verified. Eligibility via robots/canonical/sitemap is not proof of actual Google indexing.
- Production Playwright QA workflow `47458034763` passed: V2 desktop and mobile each returned HTTP 200, one H1, no horizontal overflow, zero console errors and zero page errors. Four service pages and both custom 404 routes also passed. This is functional/responsive QA at 390 px and 1440 px, not a full manual visual review.

# V2 QA

Status: **HISTORICAL SNAPSHOT — superseded by Current production status above**

- Visual authority: `assets/motoristaops-v2-reference.png`.
- Native comparison viewport: 1086 × 1448.
- Source and rendered composition: identical visible raster at native size.
- CI source lock: SHA-256 `BC85DEA5D68EF5959A28A9ECCDD6494919E7AD69D3E41C5D14E594DF2FDD19A1` and dimensions 1086 × 1448.
- Public CDN pixel check: PSNR `average:inf`; Hostinger's lossless metadata rewrite does not alter any pixel.
- HTML visible drift: none in the initial state.
- Navigation anchors: tested.
- Form fields: tested locally.
- Console errors: historical result for the earlier preview snapshot only; not a current production browser-console result.
- Public validation: PASS in workflow run `43663091601`.
- `https://www.motoristaops.com.br/v2/`: historical preview response with `noindex,nofollow,noarchive`; this directive has been removed from the current production V2.
- `https://www.motoristaops.com.br/`: HTTP 200 and unchanged by the isolated V2 deploy.
- `https://dashboard.motoristaops.com.br/`: HTTP 200 and isolated from the V2 deploy.

Evidence:

- `qa/literal-reference-1086x1448.png`
- `qa/comparison-literal-1086x1448.png`
- `../design-qa.md`
