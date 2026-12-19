/* =====================================================================
   Jury app demo data. Everything here is FICTIONAL demo content.
   - DEMO_PACKETS use the exact shape the Awards application writes to
     localStorage "repo-jury-inbox" (see awards/apply/apply.js packet()),
     so a real submission and a demo one go through the same code.
   - If a real packet for the same person is in the inbox, it wins.
   ===================================================================== */
(() => {
const Q = window.AWARD_QUESTIONS || {}, QD = window.AWARD_QUESTIONS_DEFAULT;
const AW = slug => (window.AWARDS || []).find(a => a.slug === slug);
const FAM = id => ((window.AWARD_FAMILIES || []).find(f => f.id === id) || {}).name || id;
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* build a packet: answers[] fills each step's text in order; other items get demo evidence */
function mk(id, applicant, company, cats, extra = {}) {
  return {
    id, app: 'awards-2027', status: 'submitted', submittedAt: extra.at || '2026-12-05T10:00:00.000Z',
    answeredWith: extra.guided ? 'guided interview' : 'form', demo: true,
    applicant, company, sources: extra.sources || { 'person.name': 'LinkedIn', 'person.title': 'LinkedIn', 'company.founded': 'Company registry (MCA)', 'company.team': 'Estimated from LinkedIn', 'person.born': 'Estimated from graduation year' },
    introVideo: { video: 'record', name: 'intro-' + slugify(applicant.name) + '.mp4', seconds: 96 },
    incorporation: { file: 'certificate-of-incorporation-' + slugify(company.name) + '.pdf', size: 214000 },
    categories: Object.entries(cats).map(([slug, answers]) => {
      const a = AW(slug); if (!a) return null;
      const spec = Q[slug] || (QD ? QD(a) : { steps: [] });
      let t = 0;
      return {
        slug, name: a.name, family: FAM(a.family),
        answers: spec.steps.map(s => ({
          step: s.title, question: s.q, assesses: s.assesses || '', draftQuestion: !!s.draft,
          items: s.items.map(it => ({ type: it.type, label: it.label || 'Answer', value: demoVal(it, cats, () => answers[t++], applicant, company) }))
        })).filter(x => !x.items.some(i => i.type === 'text') || x.items.some(i => i.type === 'text' && i.value)) /* demo answers were written before KPMG's criteria: show only the criteria they cover */
      };
    }).filter(Boolean),
    consent: { ai: true, jury: true, sensitive: true, caseStudy: true }, declaration: { a: true, b: true },
    dossier: extra.dossier || null
  };
}
function demoVal(it, answers, next, ap, co) {
  switch (it.type) {
    case 'text': return next() || null;
    case 'file': return { file: slugify(it.label || it.id) + '.pdf', size: 180000 + Math.round(Math.random() * 900000) };
    case 'link': return 'https://' + (co.website || 'example.in') + '/' + slugify(it.label || it.id).slice(0, 24);
    case 'video': return { video: 'link', name: 'demo-' + slugify(co.name) + '.mp4', seconds: 150 };
    case 'yesno': return 'Yes';
    case 'person': return { name: (answers.ref || ['Ravi Shankar', 'Investor'])[0], role: (answers.ref || ['', 'Investor'])[1], email: 'referee@' + (co.website || 'example.in') };
    case 'table': return answers.table || [];
    default: return null;
  }
}

const P = (name, title, city, born, extra = {}) => Object.assign({ name, title, city, born, email: slugify(name.split(' ')[0]) + '@example.in', phone: '+91 98' + String(Math.abs(hash(name))).slice(0, 8).padEnd(8, '0'), linkedin: 'linkedin.com/in/' + slugify(name) }, extra);
const C = (name, website, oneLiner, founded, team, registeredIn, stage, sector) => ({ name, website, oneLiner, founded, team, registeredIn, stage, sector });
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }

window.JURY_DEMO_PACKETS = [
  mk('RA27-AISHA', P('Aisha Naidu', 'Co-founder & CEO, BhashaOS', 'Bengaluru, Karnataka', '1998', { email: 'aisha@bhashaos.com', linkedin: 'linkedin.com/in/aisha-naidu' }),
    C('BhashaOS', 'bhashaos.com', 'Voice AI that works in 14 Indian languages, and a low-cost speaker for people who will never type.', '2023', '9 people', 'Bengaluru', 'Seed', 'AI · Voice · Indic languages'),
    {
      'ai-for-india': [
        'We built a voice stack that understands code-mixed speech in 14 Indian languages and runs on a Rs 1,900 speaker with no screen. Three state helplines now answer farmers and pensioners in their own dialect instead of a Hindi or English IVR.',
        'Calls resolved without a human went from 22% to 71% on the Karnataka pension helpline between March and October 2026. Average call time fell from 6.5 to 2.1 minutes. The helpline publishes these numbers monthly.',
        'We stopped selling to banks for nine months to focus on helplines, which cost us our largest pilot. Our first Tulu model was wrong for coastal speakers and we pulled it after two weeks.'
      ],
      'builder-of-the-year': [
        'I moved the company from an API product to owning the device and the helpline workflow, after we saw that the model was never the bottleneck: the phone and the menu tree were.',
        'Going from API to device took us from 2 paying customers to 3 state governments and 41,000 weekly callers in eight months.',
        'I had argued against hardware for a year. Changing my mind cost us a co-founder who wanted to stay pure software, and we let go of two people.'
      ],
      'first-angel-cheque': [
        'I wrote the first cheque into Kitekart in 2019, Rs 5 lakh, when it was two people selling kites on WhatsApp in Ahmedabad. Nobody else was in; the next cheque came eleven months later.',
        'The founder had already sold 3,000 kites through one WhatsApp group with no app. She knew every seller by name and kept a notebook of why each order was late. I backed the notebook.',
        'Kitekart raised a seed in 2021 and Series A in 2024. Paperlane raised seed. Tiffinbox shut down in 2022: I backed the idea, not the founder\'s grit, and that was the mistake.',
        'When their payment gateway froze funds in Diwali week 2020, I spent two nights getting them onto a second gateway and lent them working capital for a month.'
      ],
      table: [{ c: 'Kitekart', y: '2019', s: 'Raised Series A' }, { c: 'Paperlane', y: '2020', s: 'Raised seed' }, { c: 'Tiffinbox', y: '2021', s: 'Shut down' }],
      ref: ['Meenal Desai', 'Commissioner, Karnataka Pension Helpline']
    },
    { at: '2026-12-09T08:42:00.000Z', guided: true, dossier: {
      about: ['Co-founder & CEO of BhashaOS (founded 2023, Bengaluru, 9 people), building voice AI for people who will never type.', 'Six years building voice products; earlier led speech at a Bengaluru conversational-AI startup.', 'Angel investor since 2019 in Kitekart, Paperlane and Tiffinbox.', 'Born 1998: inside the Awards age band.'],
      activity: ['Went live with a third state helpline (Odisha) in November 2026.', 'Spoke on Indic voice AI at a Bengaluru AI meetup, October 2026.', 'Hiring two ML engineers, posted December 2026.'],
      signals: ['Live with 3 state helplines', '14 Indian languages', 'Angel investor since 2019', 'Hiring ML engineers'] } }),

  mk('RA27-ROHAN', P('Rohan Kulkarni', 'Co-founder & CTO, Ledgerline', 'Pune, Maharashtra', '1996'),
    C('Ledgerline', 'ledgerline.in', 'An AI agent that reconciles GST returns for small manufacturers.', '2022', '14 people', 'Pune', 'Series A', 'AI · Fintech · SME'),
    {
      'agent-of-the-year': [
        'Our agent pulls a manufacturer\'s purchase register, matches it against GSTR-2B, chases suppliers on WhatsApp for missing invoices and files the claim. A junior accountant used to spend four days a month on this.',
        'The agent matches and drafts supplier messages alone. A person approves any claim above Rs 50,000 and any message to a new supplier.',
        'Over the last three months it reconciled 1.2 lakh invoices for 380 firms; Shree Castings confirmed Rs 14 lakh of credit recovered. Named failure: in October it read a credit note as an invoice for 17 firms; we caught it in review and added a document-type check.',
        'Every action is logged with the source document. The agent has read-only access to books and cannot file without a signed approval token.',
        'Copy the approval threshold. Letting the agent do everything below a rupee line, and nothing above it, is what made accountants trust it.'
      ],
      'engineering': [
        'I rebuilt our invoice parser from a rules engine into a model plus a small verifier, so it handles 140 invoice layouts instead of 12.',
        'Parse accuracy went from 81% to 97.6% on our audited test set of 9,000 invoices, and onboarding a new customer fell from two weeks to a day.',
        'We froze new features for a quarter, and I got the first version of the verifier wrong: it rejected good invoices from three large suppliers.'
      ],
      ref: ['Anand Patil', 'CFO, Shree Castings']
    }, { at: '2026-12-03T11:20:00.000Z' }),

  mk('RA27-SANA', P('Sana Qureshi', 'Head of Design, Haatbox', 'Jaipur, Rajasthan', '1997'),
    C('Haatbox', 'haatbox.in', 'A wholesale ordering app for kirana stores in tier-3 towns.', '2021', '60 people', 'Jaipur', 'Series A', 'Commerce · B2B'),
    {
      'design': [
        'We replaced our search-first catalogue with a "last order" screen and voice notes, after shadowing 40 shop owners who reordered the same 30 items and could not spell brand names.',
        'Weekly orders per store went from 1.4 to 2.3 in three months, and support calls about "can\'t find item" fell by 64%.',
        'We cut the promotions carousel our sales team loved. It was the main way brands paid us, and it took two months to rebuild that revenue elsewhere.'
      ],
      'product': [
        'I owned the decision to make credit limits visible in the cart, instead of failing the order at checkout.',
        'Failed checkouts dropped from 18% to 4%, measured over 11,000 orders in September and October 2026.',
        'We delayed the loyalty programme by a quarter to ship it.'
      ],
      ref: ['Mohan Lal', 'Kirana owner, Sikar']
    }, { at: '2026-12-02T09:05:00.000Z' }),

  mk('RA27-VIKRAM', P('Vikram Joshi', 'Founder, Tarang Robotics', 'Nashik, Maharashtra', '1995'),
    C('Tarang Robotics', 'tarangrobotics.in', 'A spraying drone for grape and pomegranate farms, built and repaired in Nashik.', '2021', '22 people', 'Nashik', 'Seed', 'Hardware · Agri'),
    {
      'maker-of-the-year': [
        'We build a spraying drone that a farmer\'s son can fly after a one-day course, with a frame that survives being dropped in a vineyard and parts a local mechanic can replace.',
        '412 drones are in the field; they sprayed 61,000 acres last season with 92% flight uptime. Repair turnaround is under 48 hours because spares sit with 30 village mechanics.',
        'We gave up on autonomy for this version. Investors wanted it; farmers did not trust it, and the GPS failed under vine canopy.'
      ],
      ref: ['Sunil Pawar', 'Grape farmer, Niphad']
    }, { at: '2026-12-01T15:30:00.000Z' }),

  mk('RA27-PRIYA', P('Priya Raman', 'VP Growth, Thali Labs', 'Chennai, Tamil Nadu', '1996'),
    C('Thali Labs', 'thalilabs.com', 'Meal subscriptions for hostels and PGs, cooked in shared kitchens.', '2022', '120 people', 'Chennai', 'Series A', 'Food · Consumer'),
    {
      'growth': [
        'I opened hostel wardens as a channel: we gave wardens a dashboard of who ate what, and they recommended us to parents.',
        'Hostel subscriptions went from 3,000 to 21,000 in nine months; 58% of new subscribers came through a warden.',
        'We stopped paid Instagram completely, which our board questioned for two quarters.'
      ],
      'brand': [
        'We repositioned from "cheap tiffin" to "food your mother would approve of", and put the kitchen camera feed in the app.',
        'Parent-paid subscriptions rose from 30% to 71% of revenue, and churn fell by a third.',
        'We lost the price-sensitive students and had to close two kitchens.'
      ]
    }, { at: '2026-12-07T12:10:00.000Z' }),

  mk('RA27-ARJUN', P('Arjun Mehra', 'Founder, Openvaani', 'Hyderabad, Telangana', '1999'),
    C('Openvaani', 'openvaani.org', 'An open-source speech toolkit for Indian languages.', '2022', '5 people', 'Hyderabad', 'Grant-funded', 'Open source · AI'),
    {
      'open-source': [
        'Openvaani is an open-source speech recognition and text-to-speech toolkit for 11 Indian languages, with small models that run on a phone.',
        '1,900 GitHub stars, 140 contributors and 38 companies we know of in production, including two state e-governance apps.',
        'We said no to a closed licence deal that would have paid salaries for two years.'
      ],
      'ai-for-india': [
        'We trained models on 9,000 hours of speech recorded by volunteers in their own villages, not in studios.',
        'Word error rate in rural Telugu fell from 38% with the best commercial model to 14% with ours, on a public test set.',
        'We had to throw away a quarter of the early data because consent was not clear enough.'
      ]
    }, { at: '2026-12-10T07:45:00.000Z' }),

  mk('RA27-KAVYA', P('Kavya Reddy', 'Founder, Nuvo Health', 'Bengaluru, Karnataka', '1997'),
    C('Nuvo Health', 'nuvohealth.in', 'Remote monitoring for post-surgery patients in small-town hospitals.', '2023', '7 people', 'Bengaluru', 'Seed', 'Health · Software'),
    {
      'ten-people-or-fewer': [
        'Seven of us run remote monitoring for 23 hospitals across four states: software, nurse training, on-call support and billing.',
        '4,100 patients monitored this year; readmissions at partner hospitals fell 31% against the year before.',
        'We said no to building a hospital management system that two large chains asked for.'
      ],
      'the-unpopular-decision': [
        'We charged hospitals per patient recovered at home, not per device, against the advice of every investor we pitched.',
        'Hospitals signed in weeks instead of quarters, and our revenue per hospital is higher than device-rental competitors.',
        'Two investors walked away. We raised a smaller round than we wanted.'
      ]
    }, { at: '2026-12-04T16:00:00.000Z' }),

  mk('RA27-ISHAAN', P('Ishaan Bose', 'CFO, Kosh Finance', 'Kolkata, West Bengal', '1994'),
    C('Kosh Finance', 'koshfinance.in', 'Working capital loans for small textile traders.', '2020', '85 people', 'Kolkata', 'Series B', 'Fintech · Lending'),
    {
      'finance': [
        'I moved our lending book from daily to weekly repayments after seeing that defaults clustered on market holidays.',
        'Collection efficiency rose from 91% to 97.5%, which gave us six more months of runway without raising.',
        'We gave up some yield and had to re-sign every borrower.'
      ]
    }, { at: '2026-12-06T10:30:00.000Z' }),

  mk('RA27-NEHA', P('Neha Gupta', 'Head of Talent, Stackyard', 'Gurugram, Haryana', '1996'),
    C('Stackyard', 'stackyard.dev', 'Developer tools for Indian SaaS teams.', '2021', '48 people', 'Gurugram', 'Series A', 'Developer tools'),
    {
      'talent': [
        'I replaced interviews with paid two-day work trials for every engineering role.',
        'Twelve-month retention of engineers went from 64% to 93%, and time to first shipped feature halved.',
        'We lost candidates who could not take two days off. I added a weekend option after six months.'
      ]
    }, { at: '2026-12-08T13:15:00.000Z' }),

  mk('RA27-FARHAN', P('Farhan Shaikh', 'CEO, Kalpa Mills', 'Surat, Gujarat', '1995'),
    C('Kalpa Mills', 'kalpamills.com', 'A 40-year-old family textile mill, rebuilt as a made-to-order fabric supplier for D2C brands.', '1984', '310 people', 'Surat', 'Profitable', 'Manufacturing · Textiles'),
    {
      'the-rebuild': [
        'I took over my family\'s mill in 2022 and moved it from bulk orders for traders to small-batch fabric for 200 D2C brands, with a 7-day turnaround.',
        'Margins went from 4% to 17%; the mill was losing money in 2022 and made Rs 11 crore of profit in FY26.',
        'We stopped serving our three oldest trader customers, one of them my uncle.'
      ],
      'builder-of-the-year': [
        'I put a live order tracker on every loom and gave floor supervisors authority to reject a batch.',
        'Rejected batches fell from 9% to 2% and on-time delivery rose to 96%.',
        'I first rolled it out without the supervisors\' input and had to undo it.'
      ]
    }, { at: '2026-12-02T18:20:00.000Z' }),

  mk('RA27-DIVYA', P('Divya Menon', 'Angel investor', 'Kochi, Kerala', '1993'),
    C('Independent', 'divyamenon.in', 'Angel investor in early consumer and climate companies.', '2018', '1 person', 'Kochi', 'Angel', 'Investing'),
    {
      'first-angel-cheque': [
        'I was the first cheque into Coirloop in 2020: Rs 10 lakh, before the founders had a factory. No one else was in for 14 months.',
        'They had already sold coir pots to 200 nurseries from a garage. They knew the cost of every input to the rupee.',
        'Coirloop raised Series A in 2025. Of my 11 investments, 4 raised again, 2 shut down and 5 are still building.',
        'I introduced them to their first export buyer in the Netherlands and sat in on the first three calls.'
      ],
      table: [{ c: 'Coirloop', y: '2020', s: 'Raised Series A' }, { c: 'Kayal Foods', y: '2021', s: 'Raised seed' }, { c: 'Monsoon Labs', y: '2022', s: 'Shut down' }]
    }, { at: '2026-12-11T09:00:00.000Z' }),

  mk('RA27-SIDDHARTH', P('Siddharth Rao', 'Founder, Pinecart', 'Bengaluru, Karnataka', '1998'),
    C('Pinecart', 'pinecart.in', 'Grocery delivery for apartment complexes, batched once a day.', '2022', '35 people', 'Bengaluru', 'Seed', 'Commerce · Consumer'),
    {
      'product': [
        'I cut 10-minute delivery and moved to one batched delivery per apartment per evening.',
        'Cost per order fell from Rs 92 to Rs 31 and repeat rate rose to 68%.',
        'We lost a third of users in the first month.'
      ]
    }, { at: '2026-12-12T11:40:00.000Z' }),

  mk('RA27-TANVI', P('Tanvi Shah', 'Brand lead, Masala Theory', 'Mumbai, Maharashtra', '1997'),
    C('Masala Theory', 'masalatheory.in', 'Single-origin Indian spices, traced to the farm.', '2021', '28 people', 'Mumbai', 'Series A', 'Food · D2C'),
    {
      'brand': [
        'I put the farmer\'s name and harvest date on every jar and built the brand around the farms, not the founders.',
        'Repeat purchase went from 22% to 47%; three supermarket chains asked to stock us.',
        'We dropped the cheaper blended range.'
      ]
    }, { at: '2026-12-13T14:25:00.000Z' }),

  mk('RA27-ADITYA', P('Aditya Verma', 'Staff engineer, Railyard', 'Bengaluru, Karnataka', '1996'),
    C('Railyard', 'railyard.io', 'Deployment platform for Indian banks\' internal apps.', '2020', '70 people', 'Bengaluru', 'Series B', 'Infrastructure'),
    {
      'engineering': [
        'I rebuilt our deployment engine so banks can run it fully on-premise with no internet, which RBI\'s data rules required.',
        'Five banks went live in six months; deploy time went from 3 hours to 9 minutes.',
        'We paused two cloud features and I underestimated the migration by two months.'
      ],
      'open-source': [
        'I maintain Yardstick, an open-source load-testing tool for UPI-style payment flows.',
        '3,400 GitHub stars; used by four payment companies in production.',
        'Maintaining it nights and weekends cost me a promotion cycle.'
      ]
    }, { at: '2026-12-09T17:50:00.000Z' }),

  mk('RA27-ZOYA', P('Zoya Khan', 'Co-founder, Krishi Mitra AI', 'Lucknow, Uttar Pradesh', '1999'),
    C('Krishi Mitra AI', 'krishimitra.ai', 'A WhatsApp agent that advises small farmers on pests and prices, in Hindi and Bhojpuri.', '2023', '11 people', 'Lucknow', 'Seed', 'AI · Agri'),
    {
      'agent-of-the-year': [
        'Farmers send a photo of a leaf; the agent diagnoses the pest, checks local mandi prices and books a visit from an agronomist if it is unsure.',
        'It answers alone when confidence is above 85%; below that it hands over to one of our 14 agronomists.',
        '2.1 lakh farmers used it in the last three months; a Barabanki FPO confirmed 18% lower pesticide spend. Named failure: it misread wheat rust as nutrient deficiency in August; we added a second-opinion model.',
        'It cannot recommend any banned pesticide; every answer is logged and reviewed weekly.',
        'Copy the hand-off rule: the agent says when it does not know.'
      ],
      'ai-for-india': [
        'We built the first pest-diagnosis model trained on photos taken by farmers on cheap phones, in poor light.',
        'Diagnosis accuracy on farmer photos is 89% against 61% for the best general model.',
        'We spent six months collecting photos instead of shipping.'
      ],
      'builder-of-the-year': [
        'I moved us from an app to WhatsApp after seeing that farmers deleted apps to free phone storage.',
        'Weekly active farmers went from 9,000 on the app to 2.1 lakh on WhatsApp in five months.',
        'We threw away a year of app work, and my co-founder and I disagreed for weeks before I changed my own mind.'
      ]
    }, { at: '2026-12-10T12:00:00.000Z' }),

  mk('RA27-MANAV', P('Manav Chawla', 'Angel investor', 'New Delhi', '1992'),
    C('Independent', 'manavchawla.in', 'Angel investor in B2B software.', '2017', '1 person', 'New Delhi', 'Angel', 'Investing'),
    {
      'first-angel-cheque': [
        'First cheque into Formwise in 2019, Rs 7 lakh. The founder had quit a bank job and had one paying customer.',
        'She had rebuilt that customer\'s onboarding form 30 times in three weeks. I had never seen anyone listen that fast.',
        'Formwise raised Series B in 2026. Of 15 investments, 3 raised a Series A, 6 shut down.',
        'I sat in on their first 20 sales calls and wrote the first pricing page.'
      ],
      table: [{ c: 'Formwise', y: '2019', s: 'Raised Series B' }, { c: 'Ledgerkit', y: '2020', s: 'Shut down' }]
    }, { at: '2026-12-14T10:10:00.000Z' }),

  mk('RA27-LAKSHMI', P('Lakshmi Iyer', 'Founder, Sutradhar Motors', 'Coimbatore, Tamil Nadu', '1996'),
    C('Sutradhar Motors', 'sutradharmotors.in', 'Retrofit kits that turn diesel autorickshaws electric in a day.', '2021', '40 people', 'Coimbatore', 'Series A', 'Hardware · EV'),
    {
      'maker-of-the-year': [
        'Our kit converts a diesel three-wheeler to electric in one day at a local garage, with a battery the driver leases.',
        '2,700 conversions on the road; drivers save Rs 9,000 a month on fuel; 97% of kits passed the ARAI field test.',
        'We gave up on building our own battery cells.'
      ],
      'the-unpopular-decision': [
        'We trained and certified local garages to fit our kits instead of building our own service centres.',
        'We reached 40 towns in a year; a service-centre model would have reached 6.',
        'Quality varied early, and we recalled 80 kits fitted badly in Madurai.'
      ]
    }, { at: '2026-12-05T08:30:00.000Z' }),

  mk('RA27-RITIKA', P('Ritika Jain', 'Founder, Lokal Kitchens', 'Indore, Madhya Pradesh', '1998'),
    C('Lokal Kitchens', 'lokalkitchens.in', 'Cloud kitchens run by home cooks, with shared delivery.', '2022', '8 people', 'Indore', 'Seed', 'Food · Marketplace'),
    {
      'ten-people-or-fewer': [
        'Eight of us run a network of 260 home cooks across Indore and Bhopal: onboarding, food safety, delivery and payments.',
        '1.4 lakh orders this year; cooks earn Rs 22,000 a month on average.',
        'We refused to open in a third city until food-safety audits were automated.'
      ]
    }, { at: '2026-12-15T09:45:00.000Z' }),

  mk('RA27-KUNAL', P('Kunal Bhatt', 'Founding engineer, Nyay AI', 'Ahmedabad, Gujarat', '1997'),
    C('Nyay AI', 'nyay.ai', 'Reads and explains court documents in Gujarati, Marathi and Hindi.', '2023', '12 people', 'Ahmedabad', 'Seed', 'AI · Legal'),
    {
      'ai-for-india': [
        'Our model reads scanned court orders, often handwritten or stamped, and explains them to litigants in their language.',
        'Used by 6 district legal aid offices; time to explain an order fell from 40 minutes to 6.',
        'We had to drop English summaries to focus on regional languages.'
      ],
      'engineering': [
        'I built the OCR and layout pipeline that handles stamps, handwriting and carbon copies.',
        'Character accuracy on court scans rose from 72% to 95%.',
        'I rewrote it twice.'
      ]
    }, { at: '2026-12-11T16:35:00.000Z' }),

  mk('RA27-RHEA', P('Rhea Thomas', 'Design lead, Bus Saathi', 'Kochi, Kerala', '1998'),
    C('Bus Saathi', 'bussaathi.in', 'Live bus tracking and tickets for state transport buses.', '2022', '26 people', 'Kochi', 'Seed', 'Mobility · Consumer'),
    {
      'design': [
        'We designed the ticket screen around the conductor, not the passenger: one large QR and the route number in Malayalam, readable in a moving bus at night.',
        'Digital tickets on partner routes went from 3% to 38% of fares in six months; conductor complaints fell to almost none.',
        'We dropped seat selection, the feature our investors liked most.'
      ]
    }, { at: '2026-12-08T10:20:00.000Z' }),

  mk('RA27-VARUN', P('Varun Iyengar', 'Co-founder & CEO, Claimly', 'Chennai, Tamil Nadu', '1995'),
    C('Claimly', 'claimly.in', 'An AI agent that processes cashless health-insurance claims for TPAs.', '2022', '30 people', 'Chennai', 'Series A', 'AI · Insurtech'),
    {
      'agent-of-the-year': [
        'The agent reads hospital pre-authorisation requests, checks them against the policy, asks the hospital for missing papers and drafts the approval for a doctor to sign.',
        'It handles document checks and follow-ups alone; a doctor signs every approval and every rejection.',
        'Over three months it processed 64,000 pre-auths for two TPAs; median turnaround fell from 4 hours to 35 minutes, confirmed by one TPA. Named failure: it missed a room-rent cap on 112 claims in September; we added a policy-clause checklist.',
        'No approval or rejection leaves without a doctor\'s signature; it sees only the claim file; every step is logged.',
        'Copy the rule that the agent never says no on its own.'
      ]
    }, { at: '2026-12-12T09:15:00.000Z' }),

  mk('RA27-ANJALI', P('Anjali Nair', 'Head of Design, Saathi Bank', 'Thiruvananthapuram, Kerala', '1995'),
    C('Saathi Bank', 'saathibank.in', 'A digital savings bank for self-help groups.', '2020', '150 people', 'Thiruvananthapuram', 'Series B', 'Fintech · Banking'),
    {
      'design': [
        'We designed the app for a group of women sharing one phone, with a group screen and voice confirmations.',
        'Active groups rose from 4,000 to 31,000; failed transactions fell by 70%.',
        'We removed individual accounts from the first screen, which our regulator questioned.'
      ]
    }, { at: '2026-12-06T15:05:00.000Z' })
];

/* jurors, grand jury and administrators (fictional) */
window.JURY_USERS = [
  { id: 'u-meera', name: 'Meera Iyer', role: 'jury', org: 'Jury · Repo Awards', email: 'meera@jury.therepo.in', active: true },
  { id: 'u-kabir', name: 'Kabir Mehta', role: 'jury', org: 'Jury · Repo Awards', email: 'kabir@jury.therepo.in', active: true },
  { id: 'u-nandini', name: 'Nandini Rao', role: 'grand_jury', org: 'Grand Jury · Repo Awards', email: 'nandini@jury.therepo.in', active: true },
  { id: 'u-tara', name: 'Tara Sen', role: 'jury', org: 'Jury · Repo Awards', email: 'tara@jury.therepo.in', active: true, reserve: true },
  { id: 'u-priya', name: 'Priya Menon', role: 'admin', org: 'Administrator · KPMG', email: 'priya.menon@kpmg.example', active: true },
  { id: 'u-repo', name: 'Repo Awards team', role: 'admin', org: 'Administrator · The Repo', email: 'awards@therepo.in', active: true }
];
})();
