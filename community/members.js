/* =====================================================================
   Repo Community: demo members, benefits and the WhatsApp feed.
   ALL NAMES AND COMPANIES ARE FICTIONAL (Mayank, 2026-12-17).
   The feed is written the way a WhatsApp export reads, with phone numbers,
   emails and outsiders' names in it. RC_FEED.redact() strips those before
   anything is shown, so the page shows exactly what a member would see.
   ===================================================================== */
window.RC_PERKS = [
  // [icon, title, what it is, inner, outer]  value: true | false | 'text'
  ['wa', 'Private WhatsApp group', 'Where the circle talks every day. Moderated by Repo.', 'Inner Circle group', 'Outer Circle community'],
  ['users', 'Detailed member profiles', 'What each member built, what they can help with, what they\u2019re looking for.', 'Every member', 'Every member'],
  ['send', 'Introductions', 'Ask Repo to introduce you. Both sides say yes before anyone shares a number.', 'Unlimited, to anyone in Repo', '2 a month, to the outer circle and office hours'],
  ['cal', 'Dinners and meetups', 'Small, off the record, 12 to 15 people.', 'A dinner every month', 'City meetups every quarter'],
  ['chat', 'Office hours', '30 minutes with someone who has done it.', 'You give them', '2 a quarter with the inner circle'],
  ['star', 'Repo Summit', 'April\u2013May 2027, Bengaluru.', 'Seat held for you', 'Priority review of your application'],
  ['play', 'Repo Originals first', 'The documentary and the show before anyone else, plus the raw interviews.', true, false],
  ['brain', 'Second brain on Repo', 'Your own second brain, if you want one, so founders can learn from how you think.', true, false],
  ['shield', 'Investor and jury access', 'Warm intros to the Repo jury and investors who back outliers early.', true, 'Through an inner-circle member'],
  ['plus', 'Invites you can send', 'To the outer circle. Repo checks every one.', 'Up to 3', 'Up to 1']
];

window.RC_MEMBERS = [
  // inner circle
  { id: 'meera-iyer', n: 'Meera Iyer', c: 'inner', role: 'Founder & CEO', co: 'Loomwell', what: 'B2B software for handloom clusters: orders, credit and export paperwork', city: 'Bengaluru', since: 2019, stage: 'Series A', team: 64, award: 'Builder of the Year 2027',
    story: 'Spent three years in weaving clusters before writing a line of code. Loomwell now runs order books for 2,300 weaver households and ships to 11 countries.',
    help: ['First 10 enterprise customers', 'Selling to non-tech buyers', 'Export compliance'], looking: ['A VP Engineering', 'Founders building for Bharat supply chains'], open: ['Intros', 'Office hours', 'Dinners'],
    past: ['Product, Flipkart (2014\u20132017)'], angel: ['Kitekart', 'Paperlane'], tags: ['B2B', 'Supply chain', 'Bharat'] },
  { id: 'arjun-bhatt', n: 'Arjun Bhatt', c: 'inner', role: 'Co-founder', co: 'Kiranaflow', what: 'Working capital for kirana stores, underwritten on UPI flows', city: 'Mumbai', since: 2020, stage: 'Series B', team: 180, award: 'Breakthrough, Fintech 2027',
    story: 'Built the first credit model on sachet-sized UPI data. 41,000 stores, losses under 2%.',
    help: ['Lending licences and NBFC partners', 'Risk models on thin data', 'Raising a Series B'], looking: ['A Head of Risk', 'Angel deals in rural fintech'], open: ['Intros', 'Angel investing'],
    past: ['Risk, Bajaj Finserv'], angel: ['Tiffinbox', 'Ledgerly', 'Sutra Pay'], tags: ['Fintech', 'Credit'] },
  { id: 'nandini-rao', n: 'Nandini Rao', c: 'inner', role: 'Grand Jury, Repo Awards', co: 'Two-time founder', what: 'Built and sold Fieldkit (2011) and Clearcase (2018)', city: 'Bengaluru', since: 2011, stage: 'Exited twice', team: null, award: 'Grand Jury 2027',
    story: 'Sold two companies, now backs first-time founders with a cheque and a weekly call.',
    help: ['Selling a company', 'Founder\u2013board fights', 'Pricing'], looking: ['Founders before their first cheque'], open: ['Office hours', 'Angel investing'],
    past: ['Founder, Fieldkit (acq. 2016)', 'Founder, Clearcase (acq. 2022)'], angel: ['22 companies'], tags: ['Exits', 'Boards', 'Pricing'] },
  { id: 'kabir-mehta', n: 'Kabir Mehta', c: 'inner', role: 'Founder', co: 'Stackgrid', what: 'Open-source observability for Indian SaaS, now used in 60 countries', city: 'Pune', since: 2021, stage: 'Seed', team: 22, award: 'Open Source 2027',
    story: '14k GitHub stars before the first sales hire. Sells to engineers, not CIOs.',
    help: ['Open-source go-to-market', 'Hiring engineers outside Bengaluru', 'Selling to the US from India'], looking: ['Design partners', 'A first sales hire'], open: ['Intros', 'Office hours'],
    past: ['SRE, Freshworks'], angel: [], tags: ['Open source', 'Dev tools', 'Global SaaS'] },
  { id: 'tara-sen', n: 'Tara Sen', c: 'inner', role: 'Founder & CEO', co: 'Medilane', what: 'Diagnostics logistics for tier-3 towns: sample pickup to report in 24 hours', city: 'Kolkata', since: 2019, stage: 'Series A', team: 310, award: 'Craft, Operations 2027',
    story: 'Runs 900 riders across 140 towns. Built the ops playbook in Excel before any software.',
    help: ['Ops at scale with a small team', 'Hiring in small towns', 'Healthcare regulation'], looking: ['A CFO', 'Founders in health logistics'], open: ['Intros', 'Dinners'],
    past: ['Operations, Practo'], angel: ['Paperlane'], tags: ['Healthcare', 'Operations'] },
  { id: 'rohan-kulkarni', n: 'Rohan Kulkarni', c: 'inner', role: 'Founder', co: 'Fieldnote', what: 'Voice notes for field sales teams, summarised into the CRM', city: 'Hyderabad', since: 2022, stage: 'Seed', team: 15, award: 'Jury referral',
    story: 'Referred by the jury after Fieldnote crossed 300 paying teams with no outbound.',
    help: ['Product-led growth in India', 'Voice AI in Indian languages'], looking: ['A Series A lead', 'A design lead'], open: ['Intros', 'Office hours'],
    past: ['PM, Zoho'], angel: [], tags: ['AI', 'Sales tools'] },
  { id: 'farah-qureshi', n: 'Farah Qureshi', c: 'inner', role: 'Co-founder', co: 'Gridleaf', what: 'Rooftop solar financing for small factories', city: 'Ahmedabad', since: 2018, stage: 'Series B', team: 120, award: 'Outlier, Climate 2027',
    story: 'Financed 38 MW of rooftop solar for MSMEs that banks would not touch.',
    help: ['Debt raising', 'Climate finance', 'Selling to MSME owners'], looking: ['Climate founders at seed'], open: ['Intros', 'Angel investing', 'Dinners'],
    past: ['Project finance, IDFC'], angel: ['Sunloop', 'Coolcart'], tags: ['Climate', 'Debt'] },
  // outer circle
  { id: 'ira-khanna', n: 'Ira Khanna', c: 'outer', role: 'Founder', co: 'Saltbox', what: 'Cloud kitchens\u2019 back office: inventory, wastage and vendor payments', city: 'Delhi', since: 2023, stage: 'Pre-seed', team: 6, award: 'Shortlist 2027',
    story: 'Ran a cloud kitchen for two years, lost money on wastage, built the tool she needed.',
    help: ['F&B operations'], looking: ['A technical co-founder', 'First 50 kitchens'], open: ['Intros'], past: ['Founder, Bowlful (shut 2022)'], angel: [], tags: ['Restaurants', 'SaaS'] },
  { id: 'vikram-shah', n: 'Vikram Shah', c: 'outer', role: 'Founder', co: 'Tollpass', what: 'Fleet payments and FASTag reconciliation for trucking companies', city: 'Jaipur', since: 2022, stage: 'Seed', team: 18, award: 'Shortlist 2027',
    story: 'Third-generation transporter. Knows every toll plaza on NH48.',
    help: ['Selling to traditional businesses'], looking: ['Fintech partners', 'A CTO'], open: ['Intros', 'Dinners'], past: ['Family business, Shah Roadways'], angel: [], tags: ['Logistics', 'Fintech'] },
  { id: 'ananya-das', n: 'Ananya Das', c: 'outer', role: 'Co-founder', co: 'Murmur Labs', what: 'Speech models for Odia, Assamese and Bengali', city: 'Bhubaneswar', since: 2024, stage: 'Idea', team: 3, award: 'Shortlist 2027',
    story: 'Left a PhD to ship. First model is in a state health helpline.',
    help: ['Speech data collection'], looking: ['Compute credits', 'Government pilots'], open: ['Intros'], past: ['Research, IIT Kharagpur'], angel: [], tags: ['AI', 'Languages'] },
  { id: 'zoya-merchant', n: 'Zoya Merchant', c: 'outer', role: 'Founder', co: 'Brightpath', what: 'After-school maths for government schools, on WhatsApp', city: 'Mumbai', since: 2023, stage: 'Pre-seed', team: 9, award: 'Shortlist 2027',
    story: '60,000 students, all on WhatsApp. No app to download.',
    help: ['WhatsApp as a product'], looking: ['Grant funding', 'A head of content'], open: ['Intros', 'Office hours'], past: ['Teach for India fellow'], angel: [], tags: ['Education', 'WhatsApp'] },
  { id: 'neel-varma', n: 'Neel Varma', c: 'outer', role: 'Founder', co: 'Cartwise', what: 'Returns management for D2C brands', city: 'Bengaluru', since: 2022, stage: 'Seed', team: 14, award: 'Shortlist 2027',
    story: 'Cut return-to-origin costs by a third for 120 D2C brands.',
    help: ['Selling to D2C founders'], looking: ['A Series A lead', 'Logistics partners'], open: ['Intros'], past: ['Category, Myntra'], angel: [], tags: ['D2C', 'Logistics'] },
  { id: 'pooja-rangan', n: 'Pooja Rangan', c: 'outer', role: 'Founder', co: 'Threadline', what: 'Traceability for cotton, farm to garment', city: 'Coimbatore', since: 2023, stage: 'Seed', team: 11, award: 'Shortlist 2027',
    story: 'EU buyers now ask for her traceability reports by name.',
    help: ['Selling to European buyers'], looking: ['Founders in textiles', 'An export advisor'], open: ['Intros', 'Dinners'], past: ['Sourcing, Arvind'], angel: [], tags: ['Textiles', 'Climate'] }
];

window.RC_FEED = (() => {
  /* Raw messages, as a WhatsApp export would have them. Never shown as is. */
  const RAW = [
    { c: 'inner', who: 'meera-iyer', t: '09:12', d: 'Today', text: 'Anyone hired a VP Eng from a big SaaS company into a 60-person team? Two finalists, very different. Happy to share notes, call me on +91 98450 33112 after 6.', re: ['\ud83d\ude4f 4'], replies: 6 },
    { c: 'inner', who: 'nandini-rao', t: '09:40', d: 'Today', text: 'Meera, ask both what they shipped themselves in the last year. Big-company VPs who stopped shipping struggle at your size. Happy to do a 20 min call.', re: ['\ud83d\udd25 7'], replies: 2 },
    { c: 'inner', who: 'arjun-bhatt', t: '11:05', d: 'Today', text: 'PSA: the new digital lending guidelines change how you report partner losses. Our counsel Rakesh Agarwal wrote a 2-pager, email me at arjun@kiranaflow.in and I\u2019ll forward it.', re: ['\ud83d\udcaf 9'], replies: 4 },
    { c: 'inner', who: 'repo', t: '14:00', d: 'Today', text: 'Dinner #4 is on. 14 seats, Indiranagar, theme: "the year I almost shut down". Reply here to hold a seat. Address goes out the day before: 12th Main, HAL 2nd Stage, Bengaluru 560038.', re: ['\u2705 11'], replies: 11 },
    { c: 'inner', who: 'farah-qureshi', t: '18:22', d: 'Yesterday', text: 'Closed our debt round. The thing that worked: we showed lenders the default data of every factory, not averages. Deck template here for anyone raising debt, ping me on 99250 41876.', re: ['\ud83c\udf89 15'], replies: 9 },
    { c: 'inner', who: 'kabir-mehta', t: '21:47', d: 'Yesterday', text: 'Looking for a first sales hire who has sold to engineers in the US. Not a closer. If you know someone, intro me, or have them write to kabir.mehta@stackgrid.dev', re: ['\ud83d\udc40 3'], replies: 5 },
    { c: 'outer', who: 'repo', t: '10:00', d: 'Today', text: 'Office hours this week: Tara Sen (ops at scale) and Kabir Mehta (open source GTM). Two slots each. Reply with your one question.', re: ['\ud83d\ude4b 12'], replies: 14 },
    { c: 'outer', who: 'ira-khanna', t: '10:31', d: 'Today', text: 'Looking for a technical co-founder who has built inventory systems. Bowlful taught me what not to do. My number is +91 98111 20931 if you want to talk.', re: ['\ud83d\udcaa 6'], replies: 3 },
    { c: 'outer', who: 'vikram-shah', t: '12:15', d: 'Today', text: 'Anyone used a bank other than the big two for FASTag issuance? Our RM Sunil Gupta at the current bank keeps delaying.', re: ['\ud83e\udd14 2'], replies: 7 },
    { c: 'outer', who: 'zoya-merchant', t: '16:44', d: 'Yesterday', text: 'If you build on WhatsApp: template approval times dropped this month. Ours came back in 4 hours. Happy to share our templates, zoya@brightpath.org.in', re: ['\ud83d\ude4f 8'], replies: 2 },
    { c: 'outer', who: 'repo', t: '19:00', d: 'Yesterday', text: 'Bengaluru meetup, Saturday 4 pm. 30 people. Venue is a member\u2019s office: Flat 402, Prestige Shantiniketan, Whitefield. RSVP in the thread.', re: ['\u2705 21'], replies: 21 }
  ];
  const MEMBER_NAMES = () => new Set(window.RC_MEMBERS.map(m => m.n));
  /* The rule: phone numbers, emails, street addresses and the names of people
     who are not members are removed. Members' names stay (they agreed to be seen). */
  function redact(text) {
    const hits = [];
    const mark = (kind) => { hits.push(kind); return `\u2063[${kind} hidden]\u2063`; };
    let t = text
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, () => mark('email'))
      .replace(/(\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, () => mark('number'))
      .replace(/\b(?:Flat|House|No\.?|\d{1,4}(?:st|nd|rd|th))\s[^.]*?(?:\b\d{6}\b|Whitefield|Bengaluru|Mumbai)(?:,?\s*\d{6}\b)?/g, () => mark('address'));
    const members = MEMBER_NAMES();
    t = t.replace(/\b(?:our counsel|our RM|RM|counsel)\s+([A-Z][a-z]+ [A-Z][a-z]+)/g, (m, name) => members.has(name) ? m : m.replace(name, mark('name')));
    return { text: t, hits };
  }
  return { RAW, redact };
})();
