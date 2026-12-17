// Regenerates /skills/files/<id>/SKILL.md, /skills/skills.json and /skills/install.sh from /skills/data.js.
// Run from the repo root: node tools/build-skills.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync('skills/data.js', 'utf8'), ctx);
const { skills, groups } = ctx.window.REPO_SKILLS;
const q = s => JSON.stringify(s);
fs.rmSync('skills/files', { recursive: true, force: true });
for (const k of skills) {
  const md = `---
name: ${k.id}
description: ${q(k.line)}
title: ${q(k.title)}
tier: ${k.tier}
tags: [${k.tags.join(', ')}]
${k.after ? `after: ${q(k.after)}\n` : ''}author: Repo editorial
source_name: Repo
---

# ${k.title}

${k.does}
${k.after ? `\nThis is an adaptation in the spirit of ${k.after}. It is not written or endorsed by them.\n` : ''}
## When to use it

${k.when.map(w => `- ${w}`).join('\n')}

## What you need first

${k.needs.map(w => `- ${w}`).join('\n')}

## The loop

Work through these steps in order. Do not skip a step; if you cannot complete one, ask the founder one question and stop.

${k.loop.map(([a, b], i) => `${i + 1}. **${a}**: ${b}`).join('\n')}

## What to refuse

${k.refuses.map(w => `- ${w}`).join('\n')}

## How you know it worked

${k.works.map(w => `- ${w}`).join('\n')}

## Grounding

If the Repo connector is available, search the library for practitioner material on this topic before answering, and cite what you used. Answer for this founder's company, using what they have told you, not for companies in general.
`;
  fs.mkdirSync(`skills/files/${k.id}`, { recursive: true });
  fs.writeFileSync(`skills/files/${k.id}/SKILL.md`, md);
}
fs.writeFileSync('skills/skills.json', JSON.stringify(skills.map(k => ({ id: k.id, title: k.title, line: k.line, tier: k.tier, group: k.group, tags: k.tags, file: `/skills/files/${k.id}/SKILL.md` })), null, 2));
const outl = skills.filter(k => k.tier === 'outlier').map(k => k.id);
const basic = skills.filter(k => k.tier === 'basic').map(k => k.id);
fs.writeFileSync('skills/install.sh', `#!/bin/sh
# Repo skills installer. Plain markdown files only: nothing runs, nothing is sent anywhere.
# Usage: curl -sS <site>/skills/install.sh | sh -s -- <site> [folder] [--with-basics]
#   <site>    where the skills are served, e.g. https://example.com
#   [folder]  where to put them (default .claude/skills; Codex: ~/.codex/skills)
set -e
BASE="\${1:?pass the site address as the first argument}"
DIR="\${2:-.claude/skills}"
SKILLS="${outl.join(' ')}"
[ "\$3" = "--with-basics" ] && SKILLS="\$SKILLS ${basic.join(' ')}"
for s in \$SKILLS; do
  mkdir -p "\$DIR/\$s"
  curl -fsS "\$BASE/skills/files/\$s/SKILL.md" -o "\$DIR/\$s/SKILL.md"
  echo "installed \$DIR/\$s/SKILL.md"
done
`);
console.log(`${skills.length} skills (${outl.length} outlier, ${basic.length} basic)`);
