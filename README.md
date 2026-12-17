# therepoaisite

Static site for Repo, deployed on Vercel. No build step: Vercel serves the files as they are.

## Layout

| Path | What it is |
| --- | --- |
| `/` | Landing page: the Repo thesis, "Built by founders", the Summit and the Awards, the platform apps, the letter. Logos live in `/kit/logo/` (repo, summit, awards SVG). |
| `/thesis/` | The Repo thesis v2: 7 short scroll steps with a starfield and optional sound. Mayank asked for it short: knowledge is everywhere but access is not, only for serious builders with signal, not another community, guarded and precious, the next kind of company, the world comes here. Self-contained page. |
| `/summit/`, `/awards/`, `/awards/categories/` (+ one page per award) | Summit and Awards pages from Hari's doc (Awards page v2 and the Summit page are final). Generated: edit `tools/build-events.mjs` (copy) and `awards/data.js` (the 17 awards), then run `node tools/build-events.mjs`. Shared `kit/event.css`, `kit/event.js`. Apply goes to `/awards/apply/` (with `?award=<slug>` from an award page, so that award is pre-selected); Nominate still opens the login and a placeholder. |
| `/awards/apply/` | The Awards application (Mayank's Figma wireframes + the CII signup pattern): Repo sign-in, an "Is this you?" profile built from LinkedIn / ChatGPT / public records, consent (AI, jury, sensitive data, case study), then guided mode (AI interview by chat, voice or video) or the form: About you, Company, Categories (up to 3, suggested), Evidence per award, Review & submit, hand-off to the Jury app. Questions per award live in `awards/apply/questions.js` (drafts marked until final). |
| `/kit/profile.js` | The shared Repo profile (`window.RepoProfile`, localStorage `repo-profile`): person, company, consent and each app's answers. Awards writes it; Summit, Second Brain, the Jury app and the Summit app read it (`RepoProfile.bind()` pre-fills any `[data-profile="company.name"]` input). Submitted applications go to localStorage `repo-jury-inbox` for the Jury app. One demo person: Aisha Naidu, BhashaOS. |
| `/directory/` | Every page on the site (the old homepage index). Linked from the landing footer. |
| `/second-brain/` | Second Brain prototype (old `/digital-twin` and `/digital-brain` redirect here): discover feed, people, profile and chat, `/admin/` invites, `/studio/` owner verify-and-tune |
| `/wisdom-circle/` | Wisdom Circle (also `/boardroom`, `/council`): councils of Second Brain people in believer, bootstrapped, funded, investor, founder and expert seats debate a decision and give a scored verdict. `/wisdom-circle/admin/` creates councils (saved in the browser for now). Runs on `api/council.js`, which needs `ANTHROPIC_API_KEY` in Vercel. |
| `/work/` | Working files hub. Not linked from the homepage and marked `noindex`. |
| `/work/repo-world/` | Repo world, PRD v3 (districts, strategy memo, funnel, circles matrix, mock-ups, why-nots) |
| `/work/circles/` | Repo circles, full-screen interactive |
| `/work/deck/` | Overview deck, 14 slides (arrow keys, N for notes, F to present) |
| `/work/visual-prd-v2/` | Visual PRD v2 (five layers, wireframes, R01-R27) |
| `/work/visual-prd-v1/` | Visual PRD v1 (four circles, principles, roadmap, sign-off) |
| `/work/first-principles/` | Doc: Repo from first principles |
| `/work/prd-plan/` | Doc: Dec 9 call summary and PRD plan |
| `/kit/` | Design system: `tokens.css` (brand values, the only file to edit), `kit.css` (components), `orb.js` (AI orb), `repo-skin.css` (dresses the existing pages), `doc.css` (long-form docs) |

## Design

Built on the shared Gemini-based style guide: Google Sans, JetBrains Mono for meta labels, warm neutrals and ink, the Gemini gradient (#4285F4 → #9B72CB → #D96570) only on headlines and AI moments, and black stages for immersive visuals.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000/work/.

## Deploy

Import the repo in Vercel with framework preset "Other", no build command and the repo root as output directory. `vercel.json` turns on clean URLs and adds `noindex` to `/work/`.
