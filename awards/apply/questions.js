/* The Repo Awards 2027: what we ask, per award.

   SOURCE: KPMG, "Accel SeedToScale Awards: Evidence Collection and Participant Journey"
   (discussion draft, November 2026), Part 3 "Evidence required for each award".
   From KPMG, word for word in meaning: every criterion name, what it assesses, the evidence
   asked for, its format, why it is needed, and the entry checks.
   Written by us from each criterion (KPMG gives no question wording): the question `q`.

   KPMG's rules for all evidence:
   - Every item is mandatory. Nothing optional, nothing conditional.
   - One clear document per item. Documents are one PDF per item, up to 10 MB.
     Video is a link, up to 3 minutes. Web links start with https://.
   - "Written answer only" means the criterion is judged on the answer, with no upload.
   - Confidential figures such as pricing can be hidden, as long as the figures the jury needs show.
   - Money is in INR lakh; the last financial year is April to March.
   Every applicant also gives: certificate of incorporation or DPIIT recognition (Company step),
   a signed self-declaration, and consent for the jury to verify claims and call references
   (both on the consent screen).

   The form, the guided interview, the review screen and the Jury app (criteria and dossier)
   all read from this one file.

   Each award: { entry?: { title, items, note? }, steps: [{ id, title, assesses, q, hint, items }] }
   Item types:
     text   { type:'text', id, rows? }                      the written answer
     file   { type:'file', id, label, hint }                one PDF (hint = KPMG's "why it is needed")
     link   { type:'link', id, label, hint, note }          a URL (video links too)
     table  { type:'table', id, label, hint, fields:[{ f, label, opts?, num?, url? }], add }
     yesno  { type:'yesno', id, note }
   Keys are the slugs in awards/data.js. Awards KPMG lists that the site does not list yet are
   kept below (KPMG_ONLY), ready for when they are added to awards/data.js. */
(() => {
const ans = rows => ({ type: 'text', id: 'a', rows: rows || 5 });
const pdf = (id, label, why) => ({ type: 'file', id, label, hint: why });
const web = (id, label, why) => ({ type: 'link', id, label, hint: why, note: 'Link · starts with https://' });
const vid = (id, label, why) => ({ type: 'link', id, label, hint: why, note: 'Video link · up to 3 minutes' });
const list = (id, label, why, fields, add) => ({ type: 'table', id, label, hint: why, fields, add });
/* one criterion: a written answer, plus KPMG's evidence. `ev` as a string = written answer only. */
const C = (id, title, assesses, q, ev, rows) => typeof ev === 'string'
  ? { id, title, assesses, q, hint: `Judged on ${assesses}. Written answer only: ${ev.charAt(0).toLowerCase() + ev.slice(1)}`, items: [ans(rows || 7)] }
  : { id, title, assesses, q, hint: `Judged on ${assesses}.`, items: [ans(rows || 5), ...[].concat(ev)] };
const entry = (title, items, note) => ({ title, items: [].concat(items), note });
const PROOF = { f: 'proof', label: 'Link to public proof', url: true };

const Q = {
/* ---------------- Grand Jury ---------------- */
'builder-of-the-year': { kpmg: 'Founder of the Year', steps: [
  C('fog', 'Calls in the Fog', 'decision making under uncertainty',
    'Tell us about one call you made this year before anyone could know if it was right. What did you know, what didn\u2019t you know, and what did you decide?',
    pdf('dated', 'A document from the time of the decision', 'Dated before the outcome was known, such as an investor update. Shows the decision was made before the outcome was known.')),
  C('u-turn', 'The Brave U-Turn', 'adaptability',
    'Tell us about a time you changed your mind on something big. What was the plan, what made you change it, and when?',
    pdf('before-after', 'The plan before and after the change', 'Such as two investor updates. Shows what changed and when.')),
  C('numbers', 'Proof of the Numbers', 'business outcomes',
    'What did those calls do to the business? Give the key figures.',
    pdf('ca', 'CA-certified statement of the key figures in your answer', 'Helps the jury check the numbers without seeing full accounts.')),
  C('echoes', 'Leadership That Echoes', 'leadership and people',
    'Who grew because of how you lead, and what are they doing now?',
    pdf('reference', 'Signed reference letter from someone who has left the company, with their contact details', 'Required by the definition. The jury may call them.')),
  C('last', 'Built to Last', 'sustainability',
    'Why will the company still be standing, and stronger, in five years?', 'Judged on the reasoning.')
] },
'grand-jury-prize': { kpmg: 'Grand Jury Prize', jury: true, steps: [],
  note: 'No evidence is collected from the company. The juror who puts a candidate forward submits a written case and links to public sources, such as press coverage, filings or published data, and every juror declares any conflict of interest.' },

/* ---------------- Breakthroughs ---------------- */
'agent-of-the-year': { kpmg: 'Agent of the Year',
  entry: entry('Before the questions, show that your agent qualifies.',
    pdf('deployment', 'Deployment record', 'One PDF that shows both:\n1. The go-live date, at least 3 months before you apply\n2. The name and role of the person accountable for the agent\nBoth are in the definition: an agent live for 1 month doesn\u2019t qualify.'),
    'Finalists also give a live demo to the jury.'),
  steps: [
  C('not-a-bot', 'Not Just Another Bot', 'novelty',
    'What job does your agent do, end to end, that a script or a chatbot could not?',
    vid('demo', 'Demo video of the agent at work', 'Helps the jury see the agent before the live demo.')),
  C('on-its-own', 'Works on Its Own', 'autonomy',
    'Walk us through one main task. Where does the agent act alone, and where does a person step in?',
    pdf('tasklog', 'Task log', 'A log of one main function of the agent, showing the steps it completes without a person. Shows how much the agent does on its own.')),
  C('production', 'Holds Up in Production', 'reliability',
    'How has it performed over the last three months? Give one result a customer would confirm, and one failure you named and fixed.',
    pdf('record', 'Production record, as one PDF', 'Combine these three into a single file:\n1. Performance report for the last 3 months\n2. A customer\u2019s confirmation of one verified result\n3. A short report on one named failure\nThe definition requires a verified result and a named failure.')),
  C('guardrails', 'Guardrails On', 'safety and governance',
    'What stops it from doing harm? Tell us how a person overrides it, what it can access, and what it logs.',
    pdf('policy', 'Safety and governance policy', 'Covering human override, access controls and audit logs. Shows the agent is safe to run.')),
  C('gold', 'The Gold Standard', 'the benchmark',
    'If another team copied one thing from how you built and run this agent, what should it be, and why?', 'Judged on the reasoning.')
] },
'maker-of-the-year': { kpmg: 'Maker of the Year',
  entry: entry('Before the questions, show the machine is built in India.',
    pdf('factory', 'Registration of the factory where the machine is made', 'The general eligibility checks where the founders are based, not where the machine is made. This checks the machine.')),
  steps: [
  C('different', 'Engineered Different', 'originality',
    'What is different about how this machine is engineered, compared with what was available before?',
    pdf('spec', 'Product photos and spec sheet', 'Shows what is distinctive.')),
  C('field', 'Machines in the Field', 'deployment',
    'How many machines are working today, where, and for whom?',
    pdf('deployments', 'Deployment list by customer and location', 'Verifies the units deployed.')),
  C('recognition', 'Instant Recognition', 'brand recall',
    'Why do customers come back and ask for your machine by name?',
    pdf('repeat', 'Repeat order data for the last 12 months', 'A measurable sign that customers know and choose the brand.')),
  C('hard-way', 'Made Here, the Hard Way', 'Make in India challenges',
    'What was hardest about building this in India, and how did you get past it?', 'Judged on the account of challenges.'),
  C('running', 'Built to Keep Running', 'maintainability',
    'How do you keep machines running in the field, and how often do they stop?',
    pdf('service', 'Service records for the last 12 months', 'Showing hours in service and uptime. The definition judges hours in service and reliability.'))
] },
'open-source': { kpmg: 'Open Source of the Year',
  entry: entry('Before the questions, show the project is open source.',
    web('repo', 'Link to the public code repository and its licence', 'If the code isn\u2019t open source, there\u2019s nothing to judge.')),
  steps: [
  C('apart', 'Code That Stands Apart', 'originality',
    'What does this project do that nothing else did, and what in the code makes that possible?', 'The jury reviews the public repository.'),
  C('worldwide', 'Running Worldwide', 'global adoption',
    'Who outside India runs it in production, and for what?',
    list('adopters', 'At least two organisations outside India using it in production', 'The definition requires verified adoption outside India.',
      [{ f: 'org', label: 'Organisation' }, { f: 'country', label: 'Country' }, PROOF], 'Add an organisation')),
  C('community', 'The Community Effect', 'community',
    'Who builds it with you? Tell us about contributors who are not on your team.',
    pdf('registry', 'Download and contributor figures from the package registry', 'Public numbers the jury can check.')),
  C('alive', 'Kept Alive and Secure', 'project health',
    'How do you keep it maintained and secure: releases, reviews, and how you handle vulnerabilities?', 'The jury checks releases and the security policy on the repository.')
] },
'ai-for-india': { kpmg: 'AI for India', steps: [
  C('gap', 'The India Gap', 'the problem',
    'What problem in India did existing AI tools fail to solve, and for whom?', 'Judged on the explanation.'),
  C('bharat', 'Built for Bharat', 'adaptation',
    'How did you adapt the AI for India: the data, the languages, the cost or the infrastructure?',
    pdf('technote', 'Technical note on the training data and Indian languages covered', 'Shows how the AI was adapted.')),
  C('head-to-head', 'Head-to-Head', 'proof against global models',
    'On the same task, how does yours compare with a leading global model?',
    pdf('tests', 'Test results against a leading global model on the same task, with the test method', 'The definition says global models do not solve this. This is the proof.')),
  C('reach', 'Reach Across India', 'value at scale',
    'Who uses it today: how many people, in which languages and regions?',
    pdf('usage', 'Usage report showing users, languages and regions', 'Helps the jury check reach.'))
] },

/* ---------------- Outliers ---------------- */
'the-rebuild': { kpmg: 'Rebuild', steps: [
  C('cracks', 'Seeing the Cracks Early', 'timeliness',
    'What told you the old way had to change, and when did you see it?',
    pdf('then', 'A document from the time showing why change was needed', 'Such as a board presentation. Shows the need was spotted in time.')),
  C('stopped', 'What We Stopped Doing', 'legacy practices',
    'What did you stop doing, and why was it hard to stop?',
    pdf('stopped-proof', 'Annual report extract or public announcement confirming what was stopped', 'The definition asks what the company stopped doing.')),
  C('mid-flight', 'Rebuilding Mid-Flight', 'the transition challenge',
    'How did you keep the business running while you rebuilt it?', 'Judged on the account.'),
  C('price', 'The Price of Change', 'cost',
    'What did the rebuild cost, in money, people and time?',
    pdf('cost', 'Annual report pages showing the transition cost', 'Verifies the cost the definition asks for.')),
  C('shape', 'The New Shape', 'impact',
    'What does the company look like now, compared with before?',
    pdf('results', 'Annual report pages showing results before and after', 'Shows the rebuild worked.'))
] },
'ten-people-or-fewer': { kpmg: '10 People or Fewer',
  entry: entry('Before the questions, show revenue is over the bar.',
    pdf('revenue', 'CA-certified statement of audited revenue for the last financial year', 'Confirms revenue is over the bar. The bar is part of the definition: without it, any small company could enter.')),
  steps: [
  C('leverage', 'Force Multipliers', 'leverage',
    'Which roles did you never hire, and what does that work instead?', 'Judged on the roles not hired and what does that work.'),
  C('by-choice', 'Small by Choice', 'conviction',
    'Why do you choose to stay small, when you could hire?', 'Judged on the reasoning.'),
  C('weight', 'Punching Above Weight', 'value per person',
    'What does each person on the team produce, in revenue or output?',
    pdf('headcount', 'Headcount for each month of the year, certified by the CA', 'No names or salaries. Proof that the team stayed under 10.')),
  C('army', 'No Hidden Army', 'true team size',
    'Who works with you who is not on the payroll: contractors, agencies or outsourced teams?',
    pdf('contractors', 'CA-certified statement of contractor and outsourcing spend', 'Applies the contractor rule fairly.'))
] },
'the-unpopular-decision': { kpmg: 'Unpopular Decision', steps: [
  C('against', 'Against the Room', 'opposition',
    'What did you decide, and who was against it at the time?',
    pdf('opposition', 'A record of the opposition from the time', 'Such as board minutes or investor emails. The definition needs proof of opposition at the time.')),
  C('saw', 'What You Saw', 'insight',
    'What did you see that the people against you did not?', 'Judged on the reasoning.'),
  C('line', 'Holding the Line', 'courage',
    'What did holding to it cost you, and what made you keep going?', 'Judged on the account.'),
  C('proven', 'Proven Right', 'proof',
    'What happened after? Give the results.',
    pdf('results', 'Report showing results before and after the decision', 'Shows the decision was right.'))
] },

/* ---------------- Angels ---------------- */
'first-angel-cheque': { kpmg: 'First Check', steps: [
  C('before', 'Before Anyone Else', 'conviction and timing',
    'Tell us about the cheque: who you backed, when, and who else was in at the time.',
    [pdf('agreement', 'Investment agreement', 'Shows the date you invested.'), web('seriesA', 'Link to the Series A announcement', 'The platform counts the days between the two dates.')], 3),
  C('spark', 'Spotting the Spark', 'potential',
    'What did you see in this founder that others missed, and what made you sure enough to write the cheque?', 'Judged on what the angel saw.'),
  C('bet', 'How the Bet Played Out', 'outcome',
    'How did it go? Include the bets that did not work.',
    { type: 'table', id: 'investments', label: 'All your angel investments', hint: 'Every one, with the year and its current status. The definition asks for the number of bets and how many were right.', cols: ['Company', 'Year', 'Status today'], status: ['Still building', 'Raised seed', 'Raised Series A', 'Raised Series B', 'Raised Series C+', 'Acquired', 'Shut down'], add: 'Add an investment' }, 3),
  C('more', 'More Than a Cheque', 'value add',
    'Beyond the money, what did you do for the founder? Give one moment that mattered.',
    pdf('letter', 'Letter from the founder about your help', 'The founder confirms the value added.'), 4),
  { id: 'again', title: 'Backing the Builder Again', assesses: 'repeat founder',
    q: 'Have you backed this founder again, in a later round or a later company?',
    items: [{ type: 'yesno', id: 'a', note: 'A simple fact the jury checks against public records.' }] }
] },

/* ---------------- Craft (all entered by the startup) ---------------- */
'product': { kpmg: 'Product', steps: [
  C('insight', 'The Insight Behind the Change', 'customer insight',
    'What did you learn about your users that made you change the product?',
    pdf('analytics', 'Analytics report showing user behaviour before and after', 'The question asks for measurable change.')),
  C('original', 'Protected Originality', 'innovation',
    'What is original here? Give any trademark or patent numbers.', 'The jury checks any trademark or patent numbers you give against public registers.'),
  C('cut', 'What We Cut, and Why', 'the decision and trade-offs',
    'What did you add, what did you cut to make room for it, and why?',
    pdf('changelog', 'Release notes or changelog', 'Showing what was added and what was removed. The definition asks what was cut.')),
  C('needle', 'Moving the Needle', 'business impact',
    'Which business number moved, and by how much?',
    pdf('metric', 'Dashboard export or management report', 'Showing the business metric before and after. The question asks for before and after results.')),
  C('bar', 'Setting the Bar', 'the benchmark',
    'What should other product teams learn from this?', 'Judged on the reasoning.')
] },
'design': { kpmg: 'Design', steps: [
  C('need', 'The Overlooked Need', 'user insight',
    'What need did users have that others had missed, and how did you find it?',
    pdf('research', 'Summary of the user research behind the decision', 'Shows the insight came from real users.')),
  C('unconventional', 'Unconventional by Design', 'uniqueness',
    'What did you design that breaks with the usual way of doing it?',
    pdf('screens', 'Screenshots of the design before and after', 'The jury needs to see the design.')),
  C('behaviour', 'Users Did Differently', 'behaviour change',
    'What did users do differently after the change?',
    pdf('ab', 'Analytics or A/B test report showing behaviour before and after', 'Required by the definition.')),
  C('reference', 'World-Class Reference', 'the benchmark',
    'Which world-class design would you put this next to, and why?', 'Judged on the reasoning.')
] },
'engineering': { kpmg: 'Engineering', steps: [
  C('wall', 'The Wall', 'complexity',
    'What was the hard technical problem, and why couldn\u2019t you buy your way around it?', 'Judged on the explanation.'),
  C('trade-off', 'The Smart Trade-off', 'judgement',
    'What approach did you choose, and what did you trade away for it?',
    pdf('architecture', 'Architecture diagram before and after', 'Helps the jury follow the approach.')),
  C('before-after', 'Before vs After', 'measured results',
    'What got faster, cheaper or more reliable, and by how much?',
    pdf('monitoring', 'Monitoring report and cloud or vendor bills', 'Showing the results and the spend avoided. Required by the definition.')),
  C('unlocked', 'What It Unlocked', 'value created',
    'What could the company do afterwards that it couldn\u2019t before?', 'Judged on the impact described.')
] },
'growth': { kpmg: 'Sales/Growth', steps: [
  C('uphill', 'The Uphill Deal', 'difficulty',
    'Which deal was this, and what made it hard to win?', 'Judged on the account.'),
  C('paper', 'The Deal on Paper', 'the deal in numbers',
    'What were the numbers: size, length and dates?',
    pdf('contract', 'Signed contract or purchase order', 'Pricing can be hidden if you prefer. Proves the deal and its dates.')),
  C('angle', 'The Winning Angle', 'strategy',
    'What did you do differently that won it?', 'Judged on the reasoning.'),
  C('rupee', 'Worth Every Rupee', 'value for the customer',
    'What did the customer get out of it?',
    pdf('customer', 'Letter from the customer confirming the deal and the value they got', 'The customer confirms the value, and agrees to be named.'))
] },
'brand': { kpmg: 'Brand and Narrative', steps: [
  C('story', 'Rewriting the Story', 'narrative shift',
    'How were you seen before, and how are you seen now?',
    pdf('positioning', 'Positioning before and after', 'Such as old and new website pages. Shows the shift.')),
  C('spark', 'The Spark Behind It', 'insight',
    'What insight started the change?', 'Judged on the reasoning.'),
  C('new-faces', 'New Faces at the Door', 'who came',
    'Who started choosing you because of it: customers, hires or investors?',
    pdf('who', 'Report showing who applied, bought or invested, before and after', 'Required by the definition. Awareness figures do not count.')),
  C('walk', 'Walking the Talk', 'living the story',
    'Where does the company live the story, beyond what it says?', 'Judged on the examples given.')
] },
'talent': { kpmg: 'Talent and People', steps: [
  C('call', 'The Tough People Call', 'the decision',
    'What was the people decision, and why was it hard?',
    pdf('org', 'Org chart before and after', 'Shows the change.')),
  C('care', 'Handled with Care', 'how it was handled',
    'How did you handle it with the people it affected?', 'Judged on the account.'),
  C('muscle', 'New Muscle', 'capability created',
    'What can the team do now that it couldn\u2019t before?', 'Judged on the explanation.'),
  C('numbers', 'Showing in the Numbers', 'measured result',
    'Which results moved because of it?',
    pdf('results', 'Report showing results before and after', 'Proves the capability made a difference.'))
] },
'finance': { kpmg: 'Finance', steps: [
  C('move', 'Money Move', 'judgement',
    'What was the financial call, and why did you make it then?',
    pdf('approval', 'Board approval, or a document from the time of the decision', 'Shows when and why the decision was made.')),
  C('eyes-open', 'Eyes Wide Open', 'trade-offs',
    'What did you give up, and what risks did you accept?', 'Judged on the reasoning.'),
  C('runway', 'Runway Gained', 'financial impact',
    'What happened to runway, margin or cash?',
    pdf('ca', 'CA-certified statement of runway, margin or cash before and after', 'Verifies the impact.')),
  C('room', 'Room to Grow', 'value created',
    'What did the company do with the room it gained?', 'Judged on the impact described.')
] }
};

/* Awards in KPMG's document that awards/data.js does not list yet. Ready to go live the moment
   they are added there (add the slug below to AWARDS). */
const KPMG_ONLY = {
'startup-of-the-year': { kpmg: 'Startup of the Year', family: 'grand', steps: [
  C('yardstick', 'World-Class Yardstick', 'the global benchmark',
    'What did the company achieve that would stand out anywhere in the world?',
    web('coverage', 'Link to independent coverage of the achievement', 'Such as a news article or industry ranking. Confirms the achievement is real and recognised outside the company.')),
  C('moves', 'The Decisive Moves', 'decision making',
    'Which two or three decisions made it happen?',
    pdf('decisions', 'A document from the time of each of the 2 or 3 decisions, combined', 'Shows the decisions that came before the result.')),
  C('edge', 'The Unexpected Edge', 'innovation',
    'What is your edge that others didn\u2019t expect?', 'Judged on the explanation.'),
  C('ripple', 'Ripple Effect', 'impact',
    'What changed for customers, the industry or India because of you? Give figures.',
    pdf('impact', 'Dashboard export or management report showing the impact figures', 'Helps the jury check the numbers.')),
  C('room', 'Room to Run', 'sustainability and scalability',
    'Why can this keep growing, and what could stop it?', 'Judged on the reasoning.')
] },
'global-from-india': { kpmg: 'Global from India', family: 'breakthroughs', steps: [
  C('gap', 'Seeing the World Gap', 'insight',
    'What gap in the world market did you see from India?', 'Judged on the reasoning.'),
  C('giants', 'Beating the Giants', 'differentiation',
    'Who are the global players, and why do customers pick you over them?', 'Judged on the comparison given.'),
  C('borders', 'Revenue Without Borders', 'traction',
    'How much of your revenue comes from outside India, and from where?',
    pdf('ca', 'CA-certified statement of revenue from outside India for the last financial year', 'The definition requires verified revenue from outside India.')),
  C('for-world', 'From India, for the World', 'building from India',
    'What was hard about building for the world from India, and how did you handle it?', 'Judged on the account of challenges.')
] },
'outlier-product-of-the-year': { kpmg: 'Outlier Product of the Year', family: 'outliers',
  entry: entry('Before the questions, show the product launched in the last 12 months.',
    pdf('launch', 'Launch announcement report showing the launch date', 'The definition is tied to the 12-month window.')),
  steps: [
  C('unseen', 'Nobody Saw It Coming', 'uniqueness',
    'What did you build that nobody expected?', 'Judged on the explanation.'),
  C('bet', 'The Bold Bet', 'courage',
    'What did you risk to build it?', 'Judged on the account of risks.'),
  C('wild', 'Out in the Wild', 'usage',
    'Who uses it since launch, and do they come back?',
    pdf('usage', 'Usage report since launch showing customers and repeat use', 'Shows the product works in the real world.')),
  C('feel', 'Customers Feel It', 'value for customers',
    'What do customers say it changed for them?',
    pdf('testimonials', 'Two or three customer testimonials, combined', 'Customers\u2019 own words.'))
] },
'second-act': { kpmg: 'Second Act', family: 'outliers',
  entry: entry('Before the questions, show the previous company closed.',
    pdf('closure', 'MCA strike-off notice or public announcement that the previous company closed', 'Without this, there\u2019s no \u201csecond act\u201d.')),
  steps: [
  C('first', 'The First Chapter', 'honesty',
    'What happened with your first company, and what was your part in how it ended?', 'Judged on candour.'),
  C('lessons', 'Lessons in Action', 'lessons applied',
    'What do you do differently now because of it?', 'Judged on the reasoning.'),
  C('comeback', 'The Comeback in Numbers', 'traction',
    'How is the new company doing? Give its key results.',
    pdf('results', 'Report showing the current company\u2019s key results', 'Shows the new company works.')),
  C('bridges', 'Bridges Not Burned', 'relationships',
    'How did you treat investors, team and customers when the first company closed, and who is with you again?', 'Judged on the account.')
] },
'disruptor': { kpmg: 'Disruptor', family: 'outliers', steps: [
  C('rules', 'Changing the Rules', 'the nature of the disruption',
    'Which rule of your industry did you change, and how?', 'Judged on the explanation.'),
  C('blinked', 'The Giants Blinked', 'incumbent response',
    'How did the established players respond?',
    list('responses', 'How established players responded', 'Each with a dated link to public proof. The definition requires proof of the incumbents\u2019 response.',
      [{ f: 'who', label: 'Company' }, { f: 'what', label: 'What they did' }, { f: 'date', label: 'Date' }, PROOF], 'Add a response')),
  C('moved', 'The Market Moved', 'market shift',
    'How has the market shifted since?',
    pdf('market', 'Market data showing the shift, with the source named', 'Shows the change was real.')),
  C('customers', 'Customers Win', 'value for customers',
    'What do customers get now that they didn\u2019t before?', 'Judged on the explanation.')
] },
'the-cradle': { kpmg: 'The Cradle', family: 'ecosystem', steps: [
  C('factory', 'Founders Factory', 'track record',
    'Which founders came out of your company, and what did they build?',
    list('alumni', 'Alumni founders', 'Every row must be publicly verifiable: this is the core count.',
      [{ f: 'name', label: 'Founder' }, { f: 'company', label: 'Company' }, { f: 'round', label: 'Funding round' }, { f: 'investor', label: 'Investor' }, { f: 'amount', label: 'Amount (INR lakh)', num: true }, { f: 'proof', label: 'Link to the funding announcement', url: true }], 'Add a founder')),
  C('pound', 'Pound for Pound', 'track record for size',
    'How big has the company been, and how long did each founder work with you?',
    pdf('hr', 'HR letter confirming total headcount since the start and each alumni founder\u2019s dates of employment', 'A fair comparison by size, and confirms at least 12 months at the company.')),
  C('made', 'Where Builders Are Made', 'culture',
    'What about how you work makes people leave to build companies?', 'Judged on the examples given.'),
  C('ripple', 'The Alumni Ripple', 'ecosystem impact',
    'What have your alumni changed in the wider ecosystem?', 'Judged on the impact described.')
] },
'first-order': { kpmg: 'First Order', family: 'ecosystem', steps: [
  C('leap', 'Taking the Leap', 'commitment',
    'Which startup did you buy from first, and what did the order commit you to?',
    pdf('contract', 'Signed contract or purchase order', 'Pricing can be hidden if you prefer. Proof of the deal and its date.')),
  C('rulebook', 'Rewriting the Rulebook', 'procurement change',
    'What did you change in how you buy to make it possible?',
    pdf('letter', 'A letter from the company confirming the procurement change', 'Required by the definition.')),
  C('fair', 'Fast and Fair', 'terms',
    'How quickly did you pay, and on what terms?',
    pdf('invoices', 'Invoices showing invoice and payment dates', 'Shows how quickly the startup was paid.')),
  C('launchpad', 'The Launchpad Effect', 'value for the startup',
    'What did the contract make possible for the startup?',
    pdf('ca', 'CA-certified statement of the startup\u2019s revenue before and after the contract', 'Shows what the contract made possible, and that it was the first.'))
] },
'go-to-market': { kpmg: 'Go-to-Market', family: 'craft', steps: [
  C('road', 'The Road Less Travelled', 'the unusual path',
    'What route to customers did you take that others didn\u2019t?', 'Judged on the explanation.'),
  C('gather', 'Knowing Where They Gather', 'insight',
    'Where do your customers gather, and how did you find out?', 'Judged on the reasoning.'),
  C('zero-ad', 'Zero-Ad Growth', 'growth without paid spend',
    'How did you grow without paying for it?',
    pdf('channels', 'Report on customer sign-ups by channel, with marketing spend', 'Shows growth came without paid spend.')),
  C('six-months', 'Still Here at Six Months', 'staying power',
    'How many customers are still with you after six months?',
    pdf('cohorts', 'Cohort retention table covering at least 6 months', 'Required by the definition.'))
] },
'legal': { kpmg: 'Legal', family: 'craft', steps: [
  C('route', 'Finding the Way Through', 'the route',
    'What legal or regulatory problem stood in the way, and what route did you find?',
    pdf('order', 'Court order, regulatory approval or filing that resolved the issue', 'Proves the route worked.')),
  C('opened', 'What It Opened Up', 'value created',
    'What could the company do once it was resolved?', 'Judged on the impact described.'),
  C('path', 'A Path Others Walk', 'precedent',
    'Who else now uses the route you opened?',
    list('users', 'Who now uses the route', 'Each with a link to public proof. Required by the definition.',
      [{ f: 'who', label: 'Company or body' }, PROOF], 'Add one')),
  C('spirit', 'Spirit of the Law', 'integrity',
    'How did you stay true to what the law is for, not just its letter?', 'Judged on the account.')
] },
'operations': { kpmg: 'Operations', family: 'craft', steps: [
  C('breaking', 'The Breaking Point', 'the challenge',
    'What broke, and when?',
    pdf('incidents', 'Incident or delay data from when the old system broke', 'Shows the breaking point was real.')),
  C('rebuild', 'The Rebuild Under Load', 'solution design',
    'How did you rebuild it while it was still carrying the load?',
    pdf('process', 'Process map before and after', 'Helps the jury follow the change.')),
  C('held', 'Held at Scale', 'proof',
    'How has it held up at the higher volume?',
    pdf('performance', 'Performance report covering at least 3 months at the higher volume', 'Required by the definition.')),
  C('smoother', 'Smoother for Everyone', 'value added',
    'What got better for customers?',
    pdf('customer', 'Customer metrics before and after, such as delivery time', 'Shows the value for customers.'))
] }
};

window.AWARD_QUESTIONS = Object.assign({}, KPMG_ONLY, Q);
window.AWARD_QUESTIONS_KPMG_ONLY = Object.keys(KPMG_ONLY);
window.AWARD_EVIDENCE_RULES = {
  source: 'KPMG, Evidence Collection and Participant Journey, discussion draft, November 2026',
  rules: ['Every item is mandatory.', 'One PDF per item, up to 10 MB.', 'Video as a link, up to 3 minutes.', 'Web links start with https://.', 'Confidential figures such as pricing can be hidden, as long as the figures the jury needs show.', 'Money in INR lakh. The last financial year is April to March.'],
  everyone: ['Certificate of incorporation, or DPIIT recognition certificate', 'Signed self-declaration', 'Consent for the jury to verify claims and contact references'],
  journey: ['Register', 'Choose up to 3 awards', 'Complete the forms', 'Submit', 'Eligibility check', 'Assign a path', 'Score and shortlist (1 to 5 per criterion)', 'Verify', 'Final decision', 'Announce']
};

/* Fallback for any award not in this file yet. */
window.AWARD_QUESTIONS_DEFAULT = award => ({
  steps: [
    { id: 'work', title: 'The Work', draft: true,
      q: `What did you do? ${award.line}`,
      hint: 'Be specific: the call, the build or the change, and your part in it.',
      items: [{ type: 'text', id: 'a', rows: 6 }] },
    { id: 'proof', title: 'What Changed', draft: true,
      q: 'What changed because of it? Give a number, a date or a moment the jury can check.',
      items: [{ type: 'text', id: 'a', rows: 4 }, { type: 'file', id: 'evidence', label: 'Evidence', hint: 'A report, a dashboard export or a press piece. PDF.' }] }
  ]
});
})();
