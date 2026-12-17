// Builds ask/knowledge.md, the only thing Ask Repo (api/ask.js) answers from.
// Run after changing public copy: `node tools/build-ask.mjs`.
// Sources: tools/ask-core.md (hand-written facts) + awards/data.js + the visible text of public pages.
// Never add /work/, /admin/, /jury/ or anything with internal numbers or budgets.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const text = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<button[\s\S]*?<\/button>/gi, ' ').replace(/<form[\s\S]*?<\/form>/gi, ' ')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|h\d|li|div|section|tr|summary|dt|dd|details)>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&middot;/g, '·').replace(/&mdash;/g, '-')
  .replace(/[ \t]+/g, ' ').replace(/^ +| +$/gm, '').replace(/\n{2,}/g, '\n').trim();

const ctx = { window: {} };
vm.runInNewContext(read('awards/data.js'), ctx);
const fam = Object.fromEntries(ctx.window.AWARD_FAMILIES.map(f => [f.id, f]));
const awards = ctx.window.AWARDS.map(a => `- ${a.name} (${fam[a.family].name}; /awards/categories/${a.slug}/): ${a.line}${a.entry === 'none' ? ' No entry: chosen by the Grand Jury.' : a.entry === 'founder' ? ' By private invitation.' : ''}`).join('\n');

const sk = { window: {} };
vm.runInNewContext(read('skills/data.js'), sk);
const skills = sk.window.REPO_SKILLS.skills.filter(s => s.tier === 'outlier').map(s => `- ${s.title}${s.after ? ` (after ${s.after})` : ''}: ${s.line}`).join('\n');

const pages = [
  ['Home', '/', 'index.html'],
  ['Awards', '/awards/', 'awards/index.html'],
  ['Summit', '/summit/', 'summit/index.html'],
  ['Originals', '/originals/', 'originals/index.html'],
];

const out = `${read('tools/ask-core.md').trim()}

## All twenty-seven awards
${Object.values(fam).map(f => `${f.name}: ${f.line}`).join(' ')}
${awards}

## Skills on the shelf (outlier tier)
${skills}

# Page text, as published
${pages.map(([n, url, f]) => `## ${n} page (${url})\n${text(read(f))}`).join('\n\n')}
`;
writeFileSync(new URL('../ask/knowledge.md', import.meta.url), out);
console.log('ask/knowledge.md', out.length, 'chars');
