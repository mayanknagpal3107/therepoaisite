/* Second Brain: what the wider internet says. Hacker News, Reddit and news coverage.
   Two kinds per person:
   - own: the person's own words found on those sites (e.g. pg and patio11 comment on HN)
   - about: how others discuss their ideas (a summary of a discussion, never a quote)
   Paraphrased demo content with source labels. Not reviewed by the people named. */
window.TWIN_COMMUNITY = {
  'paul-graham': [
    ['hn', 'own', 'startup idea advice cofounder', 'On Hacker News I mostly answer founders directly: talk to users, launch earlier than feels comfortable, and do not worry about competitors until you have customers.', 'Hacker News comments by pg'],
    ['reddit', 'about', 'essays advice', 'On r/startups his essays are the most linked reading for first-time founders, though some readers argue the advice fits software in the US better than other markets.', 'Reddit r/startups discussions'],
    ['news', 'about', 'founder mode', 'His 2024 "Founder Mode" essay was covered widely and kicked off a debate about whether founders should delegate less as companies grow.', 'News coverage (2024)']
  ],
  'patrick-mckenzie': [
    ['hn', 'own', 'pricing charge more salary negotiate', 'As patio11 on Hacker News: charge more, negotiate your salary, and write things down publicly because it compounds.', 'Hacker News comments by patio11'],
    ['reddit', 'about', 'salary negotiation', 'His salary negotiation essay is a staple on Reddit career threads.', 'Reddit discussions']
  ],
  'sam-altman': [
    ['hn', 'about', 'ai openai', 'Hacker News threads on OpenAI launches split between excitement about capability and worry about safety and openness.', 'Hacker News discussions'],
    ['news', 'about', 'ai future agi', 'News coverage frames him as the main public voice for the claim that AI will change most knowledge work within a decade.', 'News coverage']
  ],
  'elon-musk': [
    ['news', 'about', 'first principles cost spacex', 'Coverage of SpaceX reusable rockets is the go-to example of first-principles cost thinking: price the raw materials, then ask why the product costs more.', 'News coverage'],
    ['reddit', 'about', 'management hardcore', 'Reddit founder threads debate his management style: many admire the speed, many warn it does not transfer to small teams without his resources.', 'Reddit discussions']
  ],
  'patrick-collison': [
    ['hn', 'own', 'developer api', 'He has long answered Stripe questions on Hacker News himself, a habit founders point to as developer-first in practice.', 'Hacker News comments by pc'],
    ['news', 'about', 'progress', 'His "progress studies" idea is covered as an argument that we should study how innovation happens, not take it for granted.', 'News coverage']
  ],
  'dhh': [
    ['hn', 'about', 'cloud leaving aws cost', 'His posts on leaving the cloud hit the Hacker News front page repeatedly, with long threads arguing the savings for steady workloads.', 'Hacker News discussions'],
    ['reddit', 'about', 'rails small teams', 'On Reddit, Rails developers cite him for small teams and boring tech; critics call the tone combative.', 'Reddit discussions']
  ],
  'jason-fried': [
    ['hn', 'about', 'calm remote', 'Hacker News threads on Basecamp essays often debate whether calm, no-growth-at-all-costs companies can win against funded rivals.', 'Hacker News discussions']
  ],
  'joel-spolsky': [
    ['hn', 'about', 'rewrite code', '"Things You Should Never Do" is still linked in almost every Hacker News thread about rewriting software from scratch.', 'Hacker News discussions']
  ],
  'naval-ravikant': [
    ['reddit', 'about', 'wealth leverage', 'His "How to Get Rich" thread is among the most shared startup reads on Reddit, with debate about how much luck it leaves out.', 'Reddit discussions']
  ],
  'nithin-kamath': [
    ['news', 'about', 'bootstrapped profitable zerodha', 'Business press regularly reports Zerodha as India\u2019s most profitable bootstrapped startup, with zero ad spend.', 'News coverage (Economic Times, Mint and others)'],
    ['hn', 'about', 'tech lean engineering', 'Zerodha\u2019s engineering posts on running a broker with a small team have reached the Hacker News front page.', 'Hacker News discussions'],
    ['reddit', 'about', 'customer trust', 'On r/IndiaInvestments, users often credit Zerodha for flat pricing and for discouraging over-trading.', 'Reddit r/IndiaInvestments discussions']
  ],
  'kailash-nadh': [
    ['hn', 'own', 'open source simple tech', 'He shares Zerodha\u2019s open source tools and lean-stack posts on Hacker News, arguing that small teams with simple tech beat big stacks.', 'Hacker News posts by Kailash Nadh']
  ],
  'sridhar-vembu': [
    ['news', 'about', 'rural bootstrap', 'News features on Zoho focus on its rural offices and on staying bootstrapped while competing globally.', 'News coverage'],
    ['reddit', 'about', 'zoho product', 'On Reddit, small businesses often recommend Zoho as the value pick against US suites.', 'Reddit discussions']
  ],
  'nandan-nilekani': [
    ['news', 'about', 'upi aadhaar dpi', 'International coverage calls India\u2019s digital public infrastructure a model other countries are studying, with Nilekani as its main architect.', 'News coverage']
  ],
  'aravind-srinivas': [
    ['hn', 'about', 'ai search answers', 'Hacker News threads on Perplexity debate answer engines versus links, and how publishers should be credited.', 'Hacker News discussions'],
    ['news', 'about', 'competing google', 'Coverage frames Perplexity as one of the few startups taking on Google search directly.', 'News coverage']
  ],
  'kunal-shah': [
    ['reddit', 'about', 'cred business model', 'Reddit threads on CRED debate its business model, while founders widely share his Delta 4 framework.', 'Reddit discussions']
  ],
  'deepinder-goyal': [
    ['news', 'about', 'quick commerce profit', 'Business coverage tracks whether quick commerce can be profitable, with Blinkit as the lead example.', 'News coverage']
  ],
  'falguni-nayar': [
    ['news', 'about', 'ipo woman founder', 'Nykaa\u2019s listing was covered as a landmark for women founders in India, and for starting a company at 50.', 'News coverage (2021)']
  ],
  'girish-mathrubootham': [
    ['news', 'about', 'nasdaq saas india', 'Freshworks\u2019 Nasdaq listing was covered as proof that Indian SaaS can go public in the US.', 'News coverage (2021)']
  ],
  'harshil-mathur': [
    ['news', 'about', 'fintech regulation', 'Coverage of Razorpay follows its path through RBI licensing and its plan to move its holding company back to India.', 'News coverage']
  ],
  'abhinav-asthana': [
    ['hn', 'about', 'api tools', 'Postman comes up in nearly every Hacker News thread about API tools, praised for reach and criticised as it grew heavier.', 'Hacker News discussions']
  ],
  'prukalpa-sankar': [
    ['news', 'about', 'data governance', 'Coverage of Atlan places it among the Indian-founded companies selling data tools to global enterprises.', 'News coverage']
  ],
  'vani-kola': [
    ['news', 'about', 'women vc', 'She is regularly profiled as one of India\u2019s most prominent women investors.', 'News coverage']
  ],
  'tanmai-gopal': [
    ['hn', 'about', 'graphql open source', 'Hasura launches have drawn long Hacker News threads on GraphQL over Postgres and open source business models.', 'Hacker News discussions']
  ],
  'steve-blank': [
    ['reddit', 'about', 'customer development', 'r/startups threads often answer "how do I validate my idea" with a link to his customer development method.', 'Reddit discussions']
  ],
  'derek-sivers': [
    ['hn', 'about', 'hell yeah', 'His short posts are frequent Hacker News favourites, especially "Hell yeah or no".', 'Hacker News discussions']
  ],
  'rob-walling': [
    ['reddit', 'about', 'bootstrap saas', 'Bootstrapper threads on Reddit point to his stair-step approach as a realistic way to start without funding.', 'Reddit discussions']
  ],
  'jason-cohen': [
    ['hn', 'about', 'pricing', 'His pricing posts on A Smart Bear are regularly shared on Hacker News when founders ask how to price SaaS.', 'Hacker News discussions']
  ]
};

/* merge into the people records: kb for chat, community list for the profile */
(function () {
  const C = window.TWIN_COMMUNITY || {};
  (window.TWIN && window.TWIN.ALL || []).forEach(p => {
    const l = C[p.id]; if (!l) return;
    p.community = l.map(([site, kind, k, a, src]) => ({ site, kind, k, a, src }));
    p.kb = (p.kb || []).concat(l.map(([site, kind, k, a, src]) => [k + (kind === 'about' ? ' what people say critics debate' : ''), a, src]));
  });
})();
