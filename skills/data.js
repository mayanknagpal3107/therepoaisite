/* Repo skills shelf: the single source for /skills and for every SKILL.md under /skills/files/.
   Edit here, then run `node tools/build-skills.mjs` to regenerate the markdown files.
   tier "outlier" = what the best operators in the world actually run. tier "basic" = useful, low priority. */
window.REPO_SKILLS = {
  groups: [
    { id: 'think', name: 'Think like the best', line: 'Decisions, strategy and the reasoning outliers use before they act' },
    { id: 'build', name: 'Build what matters', line: 'Write it down before you build it, and know why you will win' },
    { id: 'scale', name: 'Scale without losing the plot', line: 'Talent, capital and the board, run the way the great compounders run them' },
    { id: 'ai', name: 'Run an AI-native company', line: 'Redesign the company around agents, not just the tools' }
  ],
  skills: [
    {
      id: 'first-principles-teardown', group: 'think', tier: 'outlier', star: true,
      title: 'First-principles teardown', after: 'Elon Musk, Richard Feynman',
      line: 'Breaks a belief down to what is physically true, then rebuilds the answer from there',
      tags: ['strategy', 'cost', 'product'],
      does: 'It takes a constraint everyone in your industry accepts, such as "batteries cost $600 a kWh" or "enterprise sales needs a 9-month cycle", and asks what it is actually made of. Then it rebuilds the cost, the process or the product from those parts, and shows the gap between convention and physics.',
      when: ['an industry number everyone quotes is the reason you cannot do something', 'you are copying a competitor\'s structure because it is the default', 'a cost line has never been questioned since the company started'],
      needs: ['the belief or constraint, stated in one sentence', 'whatever numbers you have, even rough ones'],
      loop: [
        ['state the convention', 'write the belief as people in the industry say it, with the number attached.'],
        ['split it into parts', 'materials, labour, time, regulation, margin. keep splitting until each part is a fact you could look up.'],
        ['price the parts', 'what each part costs from the source, not from the market price of the finished thing.'],
        ['find the gap', 'the difference between the sum of the parts and what the convention says. the gap is the opportunity or the illusion.'],
        ['rebuild one path', 'one concrete way to capture part of the gap, and the first experiment that would prove it.']
      ],
      refuses: ['Reasoning by analogy ("Uber for X"). Analogy is the thing this skill replaces.', 'Stopping at a part that is still an opinion. Every leaf has to be a fact.', 'A rebuild with no first test. A teardown with no experiment is an essay.'],
      works: ['you can name the one number in your industry that is wrong, and why', 'a cost or timeline you accepted last quarter has a plan to halve it']
    },
    {
      id: 'inversion-premortem', group: 'think', tier: 'outlier', star: true,
      title: 'Inversion and pre-mortem', after: 'Charlie Munger, Gary Klein',
      line: 'Assumes the plan already failed and works out exactly why, before you spend the money',
      tags: ['decisions', 'risk', 'strategy'],
      does: 'It runs your plan backwards. It is eighteen months from now and this failed: what killed it? It writes the most likely failure stories, ranks them, and turns the top three into tripwires you can watch for now.',
      when: ['before a launch, a big hire, a new market or a raise', 'everyone in the room agrees and nobody has argued the other side', 'the plan only works if four things go right at once'],
      needs: ['the plan in a paragraph', 'the date you will judge it on'],
      loop: [
        ['set the failure date', 'name the day you will look back and call this a failure.'],
        ['write the obituaries', 'five short stories of how it died, each from a different cause: market, team, money, competition, execution.'],
        ['rank by likelihood × damage', 'not by how dramatic the story is.'],
        ['invert each one', 'what you would do on purpose to cause it, and so what you must avoid.'],
        ['set tripwires', 'for the top three, an early signal and the action you take the day it trips.']
      ],
      refuses: ['Generic risks such as "competition" or "execution". Each story needs a mechanism.', 'Mitigations with no owner or signal.', 'Talking you out of the plan. The point is to make it survive, not to stop it.'],
      works: ['the plan changed in at least one concrete way', 'you know the three signals that would make you stop, before you start']
    },
    {
      id: 'one-way-door-decisions', group: 'think', tier: 'outlier', star: true,
      title: 'One-way door decisions', after: 'Jeff Bezos, Annie Duke',
      line: 'Sorts a decision by how reversible it is, decides at the right speed and logs it so you can learn',
      tags: ['decisions', 'operating'],
      does: 'Most founders decide everything at the same speed. This skill sorts the decision first: a two-way door gets decided today with 70% of the information, a one-way door gets slowed down, argued and written up. Every decision goes into a journal with the expected outcome, so the review later judges the thinking, not the luck.',
      when: ['a decision has been open for more than a week', 'the team is debating something cheap to undo', 'you are about to sign, hire, fire, raise or price something hard to reverse'],
      needs: ['the decision as a question with options', 'what you know and what you are guessing'],
      loop: [
        ['classify the door', 'how costly and how slow is it to undo? one-way or two-way.'],
        ['set the speed', 'two-way: decide now, name the owner. one-way: list what would change your mind and get those facts.'],
        ['disagree and commit', 'record who disagreed and why, then commit everyone.'],
        ['write the prediction', 'what you expect to happen, by when, and how confident you are.'],
        ['schedule the review', 'a date to compare the result to the prediction, separating decision quality from outcome.']
      ],
      refuses: ['Treating every decision as one-way. Slowness is also a decision.', 'Judging a past call only by how it turned out.', 'Unanimity as a goal.'],
      works: ['decisions that used to take weeks now take days', 'your journal shows where your predictions are reliably off']
    },
    {
      id: 'strategy-kernel', group: 'think', tier: 'outlier',
      title: 'Strategy kernel', after: 'Richard Rumelt',
      line: 'Turns a list of goals into an actual strategy: a diagnosis, a guiding policy and actions that fit together',
      tags: ['strategy', 'planning'],
      does: 'It reads your plan and checks it for the four marks of bad strategy: fluff, no diagnosis, goals mistaken for strategy, and a long list of unrelated priorities. Then it rewrites it as a kernel: what is really going on, the one approach you will take, and three to five actions that reinforce each other.',
      when: ['annual or quarterly planning', 'your strategy slide is a list of goals', 'teams are each pursuing a different idea of what matters'],
      needs: ['your current plan or strategy document', 'the hardest problem the company faces, in your words'],
      loop: [
        ['find the crux', 'the one challenge that, if solved, unlocks the rest.'],
        ['write the diagnosis', 'what is going on, in plain words, including the uncomfortable part.'],
        ['choose a guiding policy', 'the approach, and what it rules out. a policy that rules nothing out is not one.'],
        ['design coherent actions', 'three to five moves that make each other stronger.'],
        ['mark the bad strategy', 'show which lines in the original were fluff, goals or a wish list.']
      ],
      refuses: ['Vision statements as strategy.', 'More than five priorities.', 'Actions that do not trace back to the diagnosis.'],
      works: ['anyone in the company can say what you will not do this year', 'the plan fits on one page and people still argue about it']
    },
    {
      id: 'seven-powers-check', group: 'think', tier: 'outlier',
      title: 'Seven powers check', after: 'Hamilton Helmer',
      line: 'Names which durable advantage you can actually build, and when in the company\'s life you can build it',
      tags: ['strategy', 'moat'],
      does: 'It tests your business against the seven sources of lasting advantage: scale economies, network effects, counter-positioning, switching costs, branding, cornered resource and process power. For each one it asks for both the benefit and the barrier, and maps it to the stage you are in, origination, takeoff or stability.',
      when: ['an investor asks "what is your moat?"', 'a bigger competitor is entering your market', 'you are choosing between two product bets'],
      needs: ['what you sell, to whom, and how it is delivered', 'your main competitors'],
      loop: [
        ['test each power', 'for each of the seven: is there a benefit to you, and a barrier for others? both are needed.'],
        ['match it to the stage', 'counter-positioning and cornered resource in origination, network and scale in takeoff, brand and process in stability.'],
        ['pick the one to build', 'the single power you will design the next two years around.'],
        ['name the threat', 'what an incumbent would have to give up to copy you. if nothing, there is no power yet.']
      ],
      refuses: ['"Our team" or "our tech" as a moat on its own.', 'Claiming more than two powers at the early stage.'],
      works: ['you can explain why a well-funded copycat would still lose', 'product bets get judged by which power they build']
    },
    {
      id: 'non-consensus-and-right', group: 'think', tier: 'outlier', star: true,
      title: 'Non-consensus and right', after: 'Peter Thiel, Howard Marks',
      line: 'Finds the belief you hold that most smart people disagree with, and checks whether you have earned it',
      tags: ['strategy', 'insight', 'fundraising'],
      does: 'Outsized returns come from being right about something most people get wrong. This skill pulls out your secret, the thing you believe that others do not, and makes you show the evidence and the reason others have missed it. If you are consensus, it tells you so.',
      when: ['you are writing the "why now" and "why us" for a raise', 'the idea feels obvious, which is a warning', 'you are deciding whether a crowded market still has room'],
      needs: ['what you are building and the belief behind it', 'what the smartest sceptic would say'],
      loop: [
        ['write the secret', 'one sentence: what is true that most people in this market would deny?'],
        ['place it on the grid', 'consensus or non-consensus, right or wrong. only one box makes money.'],
        ['show the evidence', 'what you have seen that others have not: data, access, experience.'],
        ['explain the blind spot', 'why smart incumbents miss it: incentives, history, distance.'],
        ['find the falsifier', 'what you would see in six months if you are wrong.']
      ],
      refuses: ['A secret that is just a market size.', 'Being contrarian without evidence. Wrong and alone is the worst box.'],
      works: ['your one-line thesis makes some smart people disagree', 'you can name the evidence only you have']
    },
    {
      id: 'working-backwards', group: 'build', tier: 'outlier', star: true,
      title: 'Working backwards', after: 'Amazon',
      line: 'Writes the launch press release and the hard FAQ before a single line of code',
      tags: ['product', 'writing', 'planning'],
      does: 'It drafts the one-page press release for the day the product ships, in the customer\'s words, then the FAQ that a sceptical customer and a sceptical CFO would ask. If the release is not exciting, or the FAQ has no good answers, you have saved months of building.',
      when: ['before committing a team to a new product or feature', 'a new idea is getting traction in meetings without anything written down', 'you need the team to agree on what "done" means'],
      needs: ['the customer and the problem', 'what you think the product does'],
      loop: [
        ['headline and subhead', 'what it is and who it is for, in one line each.'],
        ['the problem paragraph', 'in the customer\'s words, before your product existed.'],
        ['the solution and a quote', 'how it works, and what a real customer would say.'],
        ['the external FAQ', 'price, availability, what it does not do.'],
        ['the internal FAQ', 'cost, risks, dependencies, why now, what we are saying no to.']
      ],
      refuses: ['Feature lists in place of customer benefit.', 'Skipping the internal FAQ. That is where the hard truths live.'],
      works: ['ideas get killed at the press-release stage instead of after launch', 'the shipped product matches the document']
    },
    {
      id: 'six-page-memo', group: 'build', tier: 'outlier',
      title: 'The six-page memo', after: 'Amazon, Stripe',
      line: 'Replaces the slide deck with a narrative memo that forces clear thinking and better meetings',
      tags: ['writing', 'operating', 'decisions'],
      does: 'It turns a deck or a pile of notes into a narrative memo: context, the problem, options considered, the recommendation and what it costs, in full sentences. Bullet points hide weak logic; prose shows it. It also sets the meeting up: twenty minutes of silent reading, then discussion.',
      when: ['a decision meeting is coming up', 'a deck is getting longer but no clearer', 'you want the leadership team to think in writing'],
      needs: ['the decision you want', 'your current notes, deck or data'],
      loop: [
        ['write the one-line ask', 'what you want the reader to decide.'],
        ['context and tenets', 'what the reader needs to know, and the principles that decide ties.'],
        ['options, honestly', 'at least two real alternatives, with why you rejected them.'],
        ['the recommendation', 'with costs, risks and the first milestone.'],
        ['the edit pass', 'cut every adjective, every "very", every sentence the reader would skip.']
      ],
      refuses: ['Bullet points in the body.', 'Hiding the ask on page five.', 'Only one option.'],
      works: ['meetings end with a decision', 'people disagree with the memo in specifics, not vibes']
    },
    {
      id: 'founder-mode-audit', group: 'build', tier: 'outlier',
      title: 'Founder mode audit', after: 'Brian Chesky, Paul Graham',
      line: 'Finds where you have delegated too far from the detail, and where you are in the way',
      tags: ['operating', 'leadership'],
      does: 'It maps the company\'s critical work and checks how close you are to each part: product quality, hiring bar, key customers, the brand. It points to where "hire good people and get out of their way" has quietly become "lose touch with what is shipping", and where you are a bottleneck that should step back.',
      when: ['the company grew past 30 people and quality slipped', 'you learn about problems from customers before your team', 'you are in every meeting and still feel out of touch'],
      needs: ['your org chart or a list of teams', 'last month\'s calendar, roughly'],
      loop: [
        ['list the crown jewels', 'the five things that decide whether the company wins.'],
        ['measure the distance', 'how many layers between you and each one, and when you last saw the work itself.'],
        ['find the skip-levels', 'the people two or three levels down you should be talking to monthly.'],
        ['find the bottlenecks', 'decisions waiting on you that should not be.'],
        ['set the new rhythm', 'a weekly calendar that puts you in the detail where it matters, and out of it elsewhere.']
      ],
      refuses: ['Micromanagement everywhere. The audit is about where, not whether.', 'Advice to "trust your team" with no specifics.'],
      works: ['you spot quality problems before customers do', 'decisions stop queueing behind you']
    },
    {
      id: 'category-point-of-view', group: 'build', tier: 'outlier',
      title: 'Category point of view', after: 'Play Bigger, April Dunford',
      line: 'Names the problem and the category so the market sees you as the obvious answer, not one more option',
      tags: ['positioning', 'go-to-market', 'storytelling'],
      does: 'It builds the point of view behind your positioning: the old way, why it is breaking now, the new way, and why you are the one to lead it. Then it checks your positioning against your real best customers: who they are, what they compared you to, and the value they actually got.',
      when: ['buyers keep comparing you to the wrong competitor', 'your homepage could belong to five other companies', 'you are about to raise or launch publicly'],
      needs: ['your best five customers and why they bought', 'what they used before you'],
      loop: [
        ['find the real alternative', 'what customers would do if you did not exist. often a spreadsheet, not a competitor.'],
        ['name the problem', 'the problem, the way your best customers describe it, before the solution.'],
        ['old way vs new way', 'why the old way is breaking now: a shift in tech, cost, rules or behaviour.'],
        ['claim the category', 'a name the buyer would actually say, and why you lead it.'],
        ['test the line', 'read it to three customers. if they do not repeat it back, it is not done.']
      ],
      refuses: ['Inventing a category nobody searches for or says.', 'Positioning against everyone at once.'],
      works: ['prospects use your words to describe their problem', 'you lose fewer deals to "no decision"']
    },
    {
      id: 'global-from-india', group: 'build', tier: 'outlier',
      title: 'Global from day one', after: 'Indian founders who sold to the world first',
      line: 'Plans how an India-built company wins its first customers in the US or Europe, and what to build where',
      tags: ['go-to-market', 'india', 'sales'],
      does: 'It plans the specific path from India to global revenue: which market first, how to win the first ten overseas logos without a local team, where the company and the IP should sit, and what stays in India. It draws on how India-built companies such as Freshworks, Postman and BrowserStack actually did it.',
      when: ['your best customers might be abroad', 'you are deciding on a US entity or flip', 'an Indian price point is capping your growth'],
      needs: ['product, price and current customers', 'which markets you are weighing'],
      loop: [
        ['pick the beachhead', 'one country, one segment, one buyer title.'],
        ['design the remote motion', 'self-serve, inside sales from India, or a first local hire, and when each one breaks.'],
        ['price for the market', 'local value, not Indian cost-plus.'],
        ['structure check', 'entity, IP, tax and the questions to take to a lawyer, not answers in place of one.'],
        ['the first ten', 'named accounts and the channel to each.']
      ],
      refuses: ['Legal or tax conclusions. It frames the questions for your advisers.', 'Launching in three countries at once.'],
      works: ['you have a named list of ten overseas accounts and a way into each', 'your overseas price is set by value, not by your cost']
    },
    {
      id: 'bar-raiser-hiring', group: 'scale', tier: 'outlier', star: true,
      title: 'Bar raiser hiring', after: 'Amazon, Geoff Smart',
      line: 'Runs a hiring loop where every new hire has to be better than half the people already in the role',
      tags: ['hiring', 'talent', 'team'],
      does: 'It writes the scorecard as outcomes, designs the interview loop so each interviewer owns one competency, and runs a chronological career interview that finds patterns rather than rehearsed answers. It ends with reference calls the candidate did not choose, and a written debrief where the bar raiser can veto.',
      when: ['you are making a leadership or a first-of-its-kind hire', 'recent hires have not worked out', 'interviews end in "they seemed great"'],
      needs: ['the role and what success looks like in a year', 'the people who will interview'],
      loop: [
        ['scorecard first', 'mission, three to five outcomes with numbers, and the competencies that predict them.'],
        ['split the loop', 'one competency per interviewer. no two people ask the same thing.'],
        ['the career walk-through', 'every role: what were you hired to do, what did you achieve, who was your boss and what will they say?'],
        ['backchannel references', 'three people the candidate did not name, asked for a 1-10 and why not a 10.'],
        ['written debrief', 'votes written before the discussion, and a bar raiser with a veto.']
      ],
      refuses: ['"Culture fit" as a reason.', 'Hiring because the seat is empty.', 'Debriefs where people vote after hearing the most senior person.'],
      works: ['your one-year retention of new hires goes up', 'each new hire raises the average of their team']
    },
    {
      id: 'talent-density', group: 'scale', tier: 'outlier',
      title: 'Talent density and the keeper test', after: 'Reed Hastings',
      line: 'Asks for each person, would you fight to keep them, and turns the answer into a plan',
      tags: ['team', 'leadership', 'performance'],
      does: 'It walks you through the keeper test for each direct report: if they told you they were leaving, would you fight hard to keep them? It turns the answers into decisions, such as invest, reset expectations, or a generous exit, and drafts the candid conversations so they are clear and kind.',
      when: ['performance reviews are coming', 'the team feels slower than its size', 'you are avoiding a hard conversation'],
      needs: ['your direct reports and what each one owns', 'what great looks like for each role'],
      loop: [
        ['run the test', 'for each person, would you fight to keep them? yes, no, or unsure.'],
        ['unpack the unsure', 'what specifically would turn it into a yes, and have you told them?'],
        ['decide', 'invest, reset with a date, or a generous exit.'],
        ['draft the conversation', 'specific, about the work, and kind.'],
        ['raise the bar on hiring', 'what this tells you about who you hire next.']
      ],
      refuses: ['Ranking people against each other.', 'Writing anything that should be said in person first.'],
      works: ['no one on your team is surprised by where they stand', 'the team gets smaller and faster, not just bigger']
    },
    {
      id: 'capital-allocation', group: 'scale', tier: 'outlier', star: true,
      title: 'Capital allocation review', after: 'The Outsiders, Warren Buffett',
      line: 'Treats every rupee and every hour as an investment, and shows which bets to feed and which to kill',
      tags: ['finance', 'operating', 'strategy'],
      does: 'The best CEOs think of themselves as allocators. This skill lists where money and senior time are going, estimates the return on each line, compares it to the alternatives including doing nothing, and produces a short list of what to double, hold and kill.',
      when: ['budget season', 'you just raised and the plan is "hire across the board"', 'growth slowed and costs did not'],
      needs: ['a rough budget by team or initiative', 'what each one is meant to produce'],
      loop: [
        ['list the bets', 'every team, project and big spend, with what it costs in money and senior time.'],
        ['estimate the return', 'what each one produces, and how sure you are.'],
        ['price the alternative', 'what the same money or people would do elsewhere.'],
        ['double, hold, kill', 'a short list for each, with a reason.'],
        ['set the review', 'the number that would make you change your mind, and when you will check.']
      ],
      refuses: ['Spreading money evenly to avoid a fight.', 'Ignoring senior time, which is the scarcest capital.'],
      works: ['at least one thing got killed', 'your best bet got more money than it asked for']
    },
    {
      id: 'board-meeting-that-decides', group: 'scale', tier: 'outlier',
      title: 'The board meeting that decides', after: 'Andy Grove, Brad Feld',
      line: 'Turns the board meeting from a status report into the place where the three hardest calls get made',
      tags: ['board', 'fundraising', 'operating'],
      does: 'It writes the pre-read so the numbers are read before the meeting, not presented in it. It picks the two or three decisions you actually need help with, frames each with options, and plans the pre-calls so there are no surprises in the room.',
      when: ['a board meeting is within two weeks', 'the last meeting was a long slide walk-through', 'you have bad news to share'],
      needs: ['your metrics since the last meeting', 'what keeps you up at night'],
      loop: [
        ['the pre-read', 'metrics, wins, misses, in a memo sent five days ahead.'],
        ['pick the hard calls', 'the two or three decisions where the board\'s experience changes the answer.'],
        ['frame each call', 'context, options, your recommendation and what you are unsure of.'],
        ['pre-call each director', 'no surprises in the room, especially bad news.'],
        ['the follow-up', 'decisions, owners and dates within 24 hours.']
      ],
      refuses: ['Presenting slides the board could have read.', 'Hiding bad news until the meeting.'],
      works: ['most of the meeting is discussion', 'you leave with decisions, not homework']
    },
    {
      id: 'pricing-power-test', group: 'scale', tier: 'outlier',
      title: 'Pricing power test', after: 'Warren Buffett, Madhavan Ramanujam',
      line: 'Finds out whether you could raise prices tomorrow, and the value metric to charge on',
      tags: ['pricing', 'b2b', 'strategy'],
      does: 'Buffett called pricing power the single most important thing in judging a business. This skill tests yours: what happens if you raise prices by 10 percent, who would leave and why. It then finds the value metric that grows with the customer\'s success, and drafts the packaging and the conversation with existing customers.',
      when: ['you have not changed your price in a year', 'customers say yes too fast', 'you are moving upmarket'],
      needs: ['current price and plans', 'your best and worst customers and what they pay'],
      loop: [
        ['the 10 percent test', 'who would leave, who would not notice, and why.'],
        ['find the value metric', 'what grows when the customer wins: seats, usage, outcomes.'],
        ['willingness to pay', 'the questions to ask ten customers, before you set the number.'],
        ['package it', 'good, better, best, each built for a different buyer.'],
        ['the migration plan', 'how existing customers move, and what they are told.']
      ],
      refuses: ['Setting price from competitors\' pages.', 'Discounts as a default.'],
      works: ['you raised prices and retention held', 'expansion revenue grows without new logos']
    },
    {
      id: 'ai-native-org', group: 'ai', tier: 'outlier', star: true,
      title: 'AI-native org design', after: 'founders running lean, agent-heavy teams',
      line: 'Redesigns each team as if agents did most of the routine work, and shows who you hire next',
      tags: ['ai', 'operating', 'team'],
      does: 'It goes team by team and splits the work into what an agent can do now, what a person does with an agent, and what stays human. It then redraws the org for that split: fewer layers, more builders, and the new roles you need, such as the person who owns the agents and their evaluations.',
      when: ['you are planning headcount for next year', 'teams use AI tools but the org chart has not changed', 'a competitor is shipping with a third of your team'],
      needs: ['your teams and what each one produces', 'the AI tools you already use'],
      loop: [
        ['map the work', 'for each team, the recurring tasks and how many hours they take.'],
        ['sort into three', 'agent does it, person with agent, human only.'],
        ['redraw the team', 'the same output with the new split: people, layers, spans.'],
        ['name the new roles', 'who owns agent quality, evaluations, data and review.'],
        ['first pilot', 'one team, one quarter, with a before and after number.']
      ],
      refuses: ['Promising cuts before a pilot proves the output holds.', 'Automating work that should not exist at all.'],
      works: ['output per person rises and quality holds', 'next year\'s hiring plan names agent-era roles']
    },
    {
      id: 'agent-eval-loop', group: 'ai', tier: 'outlier',
      title: 'Agent evaluation loop', after: 'teams shipping AI products at scale',
      line: 'Builds the evals that tell you if your AI feature is getting better or just different',
      tags: ['ai', 'product', 'quality'],
      does: 'Every AI product is only as good as its evaluations. This skill helps you write a golden set of real cases, define what a good answer is for each, pick graders (human, model or code), and set a bar a release has to clear. It turns "it feels better" into a number.',
      when: ['you are changing models or prompts', 'customers report answers got worse', 'you cannot tell if a change helped'],
      needs: ['real inputs from customers, even twenty', 'what a good output looks like'],
      loop: [
        ['collect real cases', 'twenty to fifty real inputs, including the hard and the weird ones.'],
        ['define good', 'for each case, what must be in the answer and what must not.'],
        ['choose graders', 'code checks where possible, a model judge where not, people for the top cases.'],
        ['set the bar', 'the score a change must clear to ship.'],
        ['grow the set', 'every customer complaint becomes a new case.']
      ],
      refuses: ['Synthetic test cases only.', 'Shipping on vibes after a model change.'],
      works: ['every release has a score', 'customer complaints turn into tests within a week']
    },

    /* ---------- basics: useful, but anyone can find these. low priority ---------- */
    { id: 'investor-update', group: 'basic', tier: 'basic', title: 'Monthly investor update', line: 'The update that keeps a round warm, written in twenty minutes', tags: ['fundraising'],
      does: 'Drafts a short monthly update: numbers, wins, misses, asks.', when: ['every month'], needs: ['your metrics'], loop: [['numbers first', 'three to five metrics, same every month.'], ['wins and misses', 'honest, short.'], ['the ask', 'one or two specific asks.']], refuses: ['Hiding misses.'], works: ['investors reply with help'] },
    { id: 'deck-review', group: 'basic', tier: 'basic', title: 'Pitch deck review', line: 'Reads your deck the way a seed investor does: fast, looking for a reason to stop', tags: ['fundraising'],
      does: 'Reviews a deck slide by slide for clarity and the story.', when: ['before sending a deck'], needs: ['the deck'], loop: [['first 30 seconds', 'what a skimmer takes away.'], ['the story', 'problem, insight, traction, ask.'], ['fixes', 'the three biggest.']], refuses: ['Design notes before story notes.'], works: ['more first meetings'] },
    { id: 'cold-outreach', group: 'basic', tier: 'basic', title: 'Cold outreach', line: 'A short, specific first message to a person you want to meet', tags: ['sales'],
      does: 'Writes a short cold email or DM that earns a reply.', when: ['reaching out to a customer, hire or investor'], needs: ['who, and why them'], loop: [['why them', 'one specific reason.'], ['why you', 'one line.'], ['the ask', 'small and easy.']], refuses: ['Templates that read like templates.'], works: ['replies'] },
    { id: 'weekly-review', group: 'basic', tier: 'basic', title: 'Weekly operating review', line: 'One focus, five priorities and an honest Friday score', tags: ['operating'],
      does: 'Runs a simple weekly plan and review.', when: ['every Monday and Friday'], needs: ['last week\'s plan'], loop: [['score last week', 'honest.'], ['one focus', 'for this week.'], ['five priorities', 'no more.']], refuses: ['Ten priorities.'], works: ['fewer dropped balls'] },
    { id: 'sop-writer', group: 'basic', tier: 'basic', title: 'SOP writer', line: 'Turns how a process lives in someone\'s head into steps anyone can follow', tags: ['operating'],
      does: 'Writes a clear standard operating procedure.', when: ['handing off a process'], needs: ['a description of the process'], loop: [['steps', 'numbered.'], ['owners', 'one per step.'], ['edge cases', 'the three that break it.']], refuses: ['Vague steps.'], works: ['the process runs without you'] }
  ],

  /* Connectors: MCP servers outliers wire into their assistant so skills act on real data. */
  connectors: [
    { id: 'repo', name: 'Repo', official: true, own: true, cat: 'knowledge', line: 'The library, the playbooks, the people and the rooms, as tools your agent can call. Every skill above grounds here first.', tools: ['search_library', 'ask_practitioners', 'find_founder', 'read_playbook'], status: 'at launch' },
    { id: 'granola', name: 'Granola', cat: 'meetings', line: 'Meeting notes and transcripts. Pairs with one-way door decisions: every decision in a meeting lands in the journal.', url: 'https://www.granola.ai' },
    { id: 'notion', name: 'Notion', cat: 'docs', line: 'Where the six-page memos, press releases and board pre-reads live and get read.', url: 'https://developers.notion.com/docs/mcp' },
    { id: 'linear', name: 'Linear', cat: 'product', line: 'Issues, projects and cycles. Lets the founder mode audit see what is actually shipping.', url: 'https://linear.app/docs/mcp' },
    { id: 'stripe', name: 'Stripe', cat: 'revenue', line: 'Revenue, plans and churn. The pricing power test runs on real numbers, not guesses.', url: 'https://docs.stripe.com/mcp' },
    { id: 'posthog', name: 'PostHog', cat: 'product', line: 'Product analytics and experiments. Checks every pre-mortem tripwire against real usage.', url: 'https://posthog.com/docs/model-context-protocol' },
    { id: 'attio', name: 'Attio', cat: 'revenue', line: 'CRM for relationships: customers, candidates and investors in one graph.', url: 'https://attio.com' },
    { id: 'github', name: 'GitHub', cat: 'product', line: 'Code, pull requests and releases. Feeds the agent evaluation loop and the AI-native org map.', url: 'https://github.com/github/github-mcp-server' },
    { id: 'gmail-calendar', name: 'Gmail and Calendar', cat: 'meetings', line: 'Your week as it really is. The founder mode audit starts from the calendar, not the org chart.', url: 'https://workspace.google.com' },
    { id: 'slack', name: 'Slack', cat: 'docs', line: 'Where decisions actually get made. Pull the thread, write the memo, log the decision.', url: 'https://slack.com' },
    { id: 'exa', name: 'Exa', cat: 'knowledge', line: 'Search built for agents. First-principles teardowns and category work need sources, not memory.', url: 'https://exa.ai' },
    { id: 'figma', name: 'Figma', cat: 'product', line: 'Designs and prototypes, so working backwards ends in a screen, not just a document.', url: 'https://www.figma.com' }
  ],

  clients: [
    { id: 'claude', name: 'Claude', how: 'connector + skills', steps: ['Settings → Connectors → Add custom connector, paste the Repo URL.', 'Skills: Settings → Capabilities → Skills, upload a skill folder. In Claude Code, run the install line.'] },
    { id: 'chatgpt', name: 'ChatGPT', how: 'connector + instructions', steps: ['Settings → Apps and connectors → Advanced → turn on Developer mode, then Create and paste the Repo URL.', 'Skills: open the SKILL.md and paste it into a Project\'s instructions or a custom GPT.'] },
    { id: 'cursor', name: 'Cursor', how: 'connector + skills', steps: ['Settings → MCP → Add server, paste the Repo URL.', 'Skills: run the install line and point it at your rules folder, for example .cursor/rules.'] },
    { id: 'codex', name: 'Codex', how: 'connector + skills', steps: ['Add the Repo URL as an MCP server in ~/.codex/config.toml.', 'Skills: run the install line and point it at ~/.codex/skills.'] },
    { id: 'gemini', name: 'Gemini CLI', how: 'connector', steps: ['Add the Repo URL under mcpServers in ~/.gemini/settings.json.', 'Skills: paste a SKILL.md into GEMINI.md.'] }
  ]
};
