---
name: agent-eval-loop
description: "Builds the evals that tell you if your AI feature is getting better or just different"
title: "Agent evaluation loop"
tier: outlier
tags: [ai, product, quality]
after: "teams shipping AI products at scale"
author: Repo editorial
source_name: Repo
---

# Agent evaluation loop

Every AI product is only as good as its evaluations. This skill helps you write a golden set of real cases, define what a good answer is for each, pick graders (human, model or code), and set a bar a release has to clear. It turns "it feels better" into a number.

This is an adaptation in the spirit of teams shipping AI products at scale. It is not written or endorsed by them.

## When to use it

- you are changing models or prompts
- customers report answers got worse
- you cannot tell if a change helped

## What you need first

- real inputs from customers, even twenty
- what a good output looks like

## The loop

Work through these steps in order. Do not skip a step; if you cannot complete one, ask the founder one question and stop.

1. **collect real cases**: twenty to fifty real inputs, including the hard and the weird ones.
2. **define good**: for each case, what must be in the answer and what must not.
3. **choose graders**: code checks where possible, a model judge where not, people for the top cases.
4. **set the bar**: the score a change must clear to ship.
5. **grow the set**: every customer complaint becomes a new case.

## What to refuse

- Synthetic test cases only.
- Shipping on vibes after a model change.

## How you know it worked

- every release has a score
- customer complaints turn into tests within a week

## Grounding

If the Repo connector is available, search the library for practitioner material on this topic before answering, and cite what you used. Answer for this founder's company, using what they have told you, not for companies in general.
