/* The Repo Awards 2027: what we ask, per award.
   Source: Mayank's wireframes (Figma "STS_Wireframes", Awards > Evidence · Agent of the Year + First Check).
   Where the wireframe says "[Question to come]" the question below is a DRAFT (draft: true) until
   Mayank and KPMG share the final wording. Edit freely: the form, the guided interview,
   the review screen and the Jury hand-off all read from this one file.

   Each award: { entry: [items], steps: [{ id, title, q, draft, hint, items: [...] }] }
   Item types:
     text   { type:'text', id, label?, rows?, words? }        a written answer
     file   { type:'file', id, label, hint, accept, max }       an upload (PDF unless accept says otherwise)
     link   { type:'link', id, label, hint, note }              a URL
     video  { type:'video', id, label, hint }                   record, upload or link a video
     table  { type:'table', id, label, hint, cols:[...], status:[...] }
     yesno  { type:'yesno', id, note }
     person { type:'person', id, label, hint }                  someone the jury can contact
   `need: false` makes an item optional. */
window.AWARD_QUESTIONS = {
  'agent-of-the-year': {
    entry: {
      title: 'Before the questions, show that your agent qualifies.',
      items: [{ type: 'file', id: 'deployment', label: 'Deployment record', hint: 'One PDF that shows both:\n1. The go-live date, at least 3 months before you apply\n2. The name and role of the person accountable for the agent' }],
      note: 'Finalists also give a live demo to the jury.'
    },
    steps: [
      { id: 'not-a-bot', title: 'Not Just Another Bot', draft: true,
        q: 'What job does your agent do, end to end, that a script or a chatbot could not?',
        hint: 'Name the job, who used to do it, and what the agent decides on its own.',
        items: [{ type: 'text', id: 'a' }, { type: 'link', id: 'demo', label: 'Demo video of the agent at work', hint: 'Lets the jury see the agent before the live demo.', note: 'Video link · up to 3 minutes' }] },
      { id: 'on-its-own', title: 'Works on Its Own', draft: true,
        q: 'Walk us through one main task. Where does the agent act alone, and where does a person step in?',
        items: [{ type: 'text', id: 'a' }, { type: 'file', id: 'tasklog', label: 'Task log', hint: 'A log of one main task, showing the steps the agent completes without a person.' }] },
      { id: 'production', title: 'Holds Up in Production', draft: true,
        q: 'How has it performed over the last three months? Give one result a customer would confirm, and one failure you named and fixed.',
        items: [{ type: 'text', id: 'a', rows: 4 }, { type: 'file', id: 'record', label: 'Production record, as one PDF', hint: 'Combine these three into a single file:\n1. Performance report for the last 3 months\n2. A customer\u2019s confirmation of one verified result\n3. A short report on one named failure' }] },
      { id: 'guardrails', title: 'Guardrails On', draft: true,
        q: 'What stops it from doing harm? Tell us how a person overrides it, what it can access, and what it logs.',
        items: [{ type: 'text', id: 'a' }, { type: 'file', id: 'policy', label: 'Safety and governance policy', hint: 'Covering human override, access controls and audit logs.' }] },
      { id: 'gold', title: 'The Gold Standard', draft: true,
        q: 'If another team copied one thing from how you built and run this agent, what should it be, and why?',
        items: [{ type: 'text', id: 'a', rows: 8 }] }
    ]
  },
  'first-angel-cheque': {
    steps: [
      { id: 'before', title: 'Before Anyone Else', draft: true,
        q: 'Tell us about the cheque: who you backed, when, and who else was in at the time.',
        items: [{ type: 'text', id: 'a', rows: 3 }, { type: 'file', id: 'agreement', label: 'Investment agreement', hint: 'Shows the date you invested.' }, { type: 'link', id: 'seriesA', label: 'Link to the Series A announcement', hint: 'We count the days between your investment and the Series A.', note: 'Link · starts with https://' }] },
      { id: 'spark', title: 'Spotting the Spark', draft: true,
        q: 'What did you see in this founder that others missed, and what made you sure enough to write the cheque?',
        items: [{ type: 'text', id: 'a', rows: 7 }] },
      { id: 'bet', title: 'How the Bet Played Out', draft: true,
        q: 'How did it go? Include the bets that did not work.',
        items: [{ type: 'text', id: 'a', rows: 3 }, { type: 'table', id: 'investments', label: 'All your angel investments', hint: 'Every one, with the year and where it stands today.', cols: ['Company', 'Year', 'Status today'], status: ['Still building', 'Raised seed', 'Raised Series A', 'Raised Series B', 'Raised Series C+', 'Acquired', 'Shut down'] }] },
      { id: 'more', title: 'More Than a Cheque', draft: true,
        q: 'Beyond the money, what did you do for the founder? Give one moment that mattered.',
        items: [{ type: 'text', id: 'a', rows: 4 }, { type: 'file', id: 'letter', label: 'Letter from the founder (PDF)', hint: 'A short note from the founder in their own words.' }] },
      { id: 'again', title: 'Backing the Builder Again', draft: true,
        q: 'Have you backed this founder again, in a later round or a later company?',
        items: [{ type: 'yesno', id: 'a', note: 'The jury checks this against public records.' }] }
    ]
  }
};

/* Every other award: three questions on the work itself, until KPMG's criteria are final. */
window.AWARD_QUESTIONS_DEFAULT = award => ({
  steps: [
    { id: 'work', title: 'The Work', draft: true,
      q: `What did you do? ${award.line}`,
      hint: 'Be specific: the call, the build or the change, and your part in it.',
      items: [{ type: 'text', id: 'a', rows: 6 }] },
    { id: 'proof', title: 'What Changed', draft: true,
      q: 'What changed because of it? Give a number, a date or a moment the jury can check.',
      items: [{ type: 'text', id: 'a', rows: 4 }, { type: 'file', id: 'evidence', label: 'Evidence (optional)', hint: 'A report, a dashboard export or a press piece. PDF.', need: false }] },
    { id: 'cost', title: 'What It Cost', draft: true,
      q: 'What did you give up, get wrong, or have to stop along the way?',
      items: [{ type: 'text', id: 'a', rows: 4 }, { type: 'person', id: 'referee', label: 'Someone who can vouch for this', hint: 'A colleague, customer or investor the jury may contact.' }] }
  ]
});
