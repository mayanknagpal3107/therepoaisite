/* =====================================================================
   The Repo Summit 2027 · application questions.
   Wording is a DRAFT until Mayank sends the final Summit questions.
   EARLY = idea, building, pre-seed, seed.  LATER = Series A and after.
   Each question: id, q (the question), hint, type ('text' | 'chips' | 'multi' | 'line'),
   need (required), sample (the demo founder's answer, for "use a sample answer").
   ===================================================================== */
window.SUMMIT_STAGES = [
  { id: 'idea', t: 'Idea', s: 'Still testing the problem', band: 'early' },
  { id: 'building', t: 'Building', s: 'Working on it, not launched', band: 'early' },
  { id: 'pre-seed', t: 'Pre-seed', s: 'Launched, first users', band: 'early' },
  { id: 'seed', t: 'Seed', s: 'Paying customers, a seed round', band: 'early' },
  { id: 'series-a', t: 'Series A', s: 'Scaling what works', band: 'later' },
  { id: 'series-b', t: 'Series B or later', s: 'Scaling the company', band: 'later' }
];

window.SUMMIT_Q = {
  early: [
    { id: 'what', q: 'What are you building, and who is it for?', hint: 'Two or three sentences. The person who needs it, and what changes for them.', type: 'text', need: true,
      sample: 'Voice AI that works in 14 Indian languages, and a ₹1,900 speaker for people who will never type. It is for families in small towns who use government services, banks and helplines by phone and get stuck in English-only menus.' },
    { id: 'shipped', q: 'What have you shipped so far, and when?', hint: 'The last thing that went out to real people, with a date.', type: 'text', need: true,
      sample: 'Saathi, our helpline agent, went live with the Karnataka farmer helpline on 12 August. The speaker pilot started in 400 homes in Hubli in October.' },
    { id: 'users', q: 'Who is using it? Who would be upset if it went away?', hint: 'Users, pilots, a waitlist, letters of intent. Name one if you can.', type: 'text', need: true,
      sample: '1.9 lakh calls handled since August. The Raichur district office would be upset: they filed 4,212 claims through us in September with zero form errors.' },
    { id: 'stuck', q: 'What is the hardest problem you are stuck on right now?', hint: 'The one you would bring to a room of founders who have done it.', type: 'text', need: true,
      sample: 'Getting the speaker from a 400-home pilot to one lakh homes. We have never manufactured at volume and we don\u2019t know which state procurement route is fastest.' },
    { id: 'team', q: 'Who is building it with you?', type: 'chips', need: true, opts: ['Solo for now', 'With a co-founder', 'Two or more co-founders', 'Looking for a co-founder'], sample: 'With a co-founder' },
    { id: 'raise', q: 'Raising in the next 12 months?', type: 'chips', need: false, opts: ['Not raising', 'Pre-seed', 'Seed', 'Not sure yet'], sample: 'Not sure yet' }
  ],
  later: [
    { id: 'what', q: 'What does the company do, and how big is it today?', hint: 'One line on what you do, then team size and the number you watch most.', type: 'text', need: true,
      sample: 'Voice AI in 14 Indian languages for state helplines and banks. 46 people, ₹3.2 crore ARR, growing 3x a year.' },
    { id: 'changed', q: 'What changed in the last 12 months?', hint: 'The decision or the number that moved the most.', type: 'text', need: true,
      sample: 'We stopped selling to private banks and went all in on state helplines. Revenue tripled, sales cycles doubled.' },
    { id: 'breaking', q: 'What is breaking as you grow?', hint: 'Hiring, process, culture, a market, your own role. Be specific.', type: 'text', need: true,
      sample: 'Our first managers. Five of my first engineers now run teams and two of them are struggling. I don\u2019t know how to help without taking over.' },
    { id: 'give', q: 'What could you teach an earlier founder in the room?', hint: 'The Summit pairs people who have done it with people about to.', type: 'text', need: true,
      sample: 'How to sell to a state government without a lobbyist: the district pilot first, the paperwork nobody tells you about, and how long it really takes.' },
    { id: 'hiring', q: 'Who are you hiring next?', type: 'multi', need: false, opts: ['Engineering leaders', 'First sales leader', 'Finance or CFO', 'Product', 'Not hiring'], sample: ['Engineering leaders'] },
    { id: 'raise', q: 'Raising in the next 12 months?', type: 'chips', need: false, opts: ['Not raising', 'Series A', 'Series B', 'Series C or later', 'Not sure yet'], sample: 'Series B' }
  ],
  why: [
    { id: 'why', q: 'Why is this Summit important to you right now?', hint: 'Why this year, and why this room. Seats are few, so this is the question the council reads most closely.', type: 'text', need: true,
      sample: 'We are about to make the biggest bet in the company\u2019s life: manufacturing a speaker at volume and selling it to state governments. Nobody in our network has done both. One honest hour with someone who has would save us a year.' },
    { id: 'get', q: 'What do you want to get out of it?', hint: 'Pick all that apply.', type: 'multi', need: true,
      opts: ['Learn from founders who\u2019ve done it', 'Meet investors', 'Find a co-founder', 'Find customers', 'Hire', 'Find my people', 'Give back'], sample: ['Learn from founders who\u2019ve done it', 'Meet investors', 'Find my people'] },
    { id: 'success', q: 'What would make the day a success for you?', hint: 'Finish the sentence: "If I leave with …, it was worth it."', type: 'line', need: true,
      sample: 'If I leave with two people who have manufactured hardware in India and will take my call, it was worth it.' },
    { id: 'expect', q: 'What do you expect from us?', hint: 'Anything we should know or do to make the day work for you. Optional.', type: 'text', need: false,
      sample: 'A short brief on who is in each room before the day, so I can prepare a real question.' }
  ]
};
