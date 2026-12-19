# therepoaisite

Static site for Repo, deployed on Vercel. No build step: Vercel serves the files as they are.

## Layout

| Path | What it is |
| --- | --- |
| `/` | Landing page: the Repo thesis, "Built by founders", the Summit and the Awards, the platform apps, the letter. Logos live in `/kit/logo/` (repo, summit, awards SVG). |
| `/thesis/` | Holding page (Mayank, 17 Dec): only the opening starfield scene and "The Repo thesis is coming here". Move the pointer to steer, hold to fly, optional sound. The fuller drafts are in git history (commits d7d246d, 3344148, 290f5e6). |
| `/summit/`, `/awards/`, `/awards/categories/` (+ one page per award) | Summit and Awards pages from Hari's doc (Awards page v2 and the Summit page are final). Generated: edit `tools/build-events.mjs` (copy) and `awards/data.js` (the 17 awards), then run `node tools/build-events.mjs`. Shared `kit/event.css`, `kit/event.js`. Apply goes to `/awards/apply/` (with `?award=<slug>` from an award page, so that award is pre-selected); Nominate still opens the login and a placeholder. |
| `/awards/apply/` | The Awards application (Mayank's Figma wireframes + the CII signup pattern): Repo sign-in, an "Is this you?" profile built from LinkedIn / ChatGPT / public records, consent (AI, jury, sensitive data, case study), then guided mode (AI interview by chat, voice or video) or the form: About you, Company, Categories (up to 3, suggested), Evidence per award, Review & submit, hand-off to the Jury app. Questions per award live in `awards/apply/questions.js` (drafts marked until final). |
| `/jury/` | The Jury app, built from the jury-platform wireframes (28 captured screens): role select, sign-in per role, and three portals. Jury: award categories, nominees, dossier (profile, AI rationale, answers per criterion, evidence and eligibility checks, notes, flag), suggest nominee, confirm nominations, 1st/2nd-choice ranking with confirm, results. Grand Jury: pending approvals, remove, jury comments, voting progress, own vote. Admin: categories (new/delete), nominees (approve, flag, AI search, add, dossier download), vote control, jury vote status (top 3, scores, activity, members), publish awards, audit trail (filter, CSV), manage users. Reads `repo-jury-inbox` + demo applicants in `jury/seed.js`; state in localStorage `repo-jury-state`. |
| `/nominate/?k=<token>` | Private nominator link for industry leaders who are not on the jury: a focused nominate form with no site nav (noindex). Admins create, copy and revoke links at `/jury/#/admin/nominators`; links carry the nominator, allowed awards and limit (`jury/nominators.js`). Nominations go to localStorage `repo-nominator-inbox` and appear in the jury pipeline as pending, with "Nominated by". Jury and Grand Jury can also nominate anyone from `/jury/` → Nominate. |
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
