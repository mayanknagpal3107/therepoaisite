// Wisdom Circle: one council of seats debates the founder's decision, then a Chair gives a scored verdict.
// Seats are roles (believer, bootstrapped, funded, investor, founder, expert) filled by people from the
// Second Brain demo data. The server reads that data itself (second-brain/data.js), so the client only
// sends role ids, person ids and a short field label: never free-form prompt text for a seat.
//
// Needs ANTHROPIC_API_KEY in Vercel. Optional: COUNCIL_MODEL (default claude-opus-5-5), COUNCIL_EFFORT (default low), COUNCIL_FAST=0 to turn fast mode off.

import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

let TWIN;
function people() {
  if (!TWIN) {
    const ctx = { window: {} };
    vm.runInNewContext(readFileSync(path.join(process.cwd(), "second-brain", "data.js"), "utf8"), ctx, { timeout: 1000 });
    TWIN = ctx.window.TWIN;
  }
  return TWIN;
}

const ROLES = {
  believer: ["The believer", "backs the big, long bet and asks what this could become if it works"],
  bootstrapped: ["The bootstrapper", "built without outside money and asks how this pays for itself, and what you give up by raising"],
  funded: ["The funded founder", "raised and scaled with venture capital and asks what speed is worth here and what capital unlocks"],
  investor: ["The investor", "writes the cheques and asks about market size, risk, the return and what a sensible investor would need to see"],
  founder: ["The founder", "has sat in the founder's chair and asks what you would actually do on Monday morning"],
  expert: ["The expert", "knows the field deeply and asks what the domain, its rules and its customers really allow"],
};

const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>`]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

function seatBrief(seat, i) {
  const p = people().byId[seat.pid];
  const [roleName, roleAsk] = ROLES[seat.role];
  const field = seat.role === "expert" && seat.field ? ` Field: ${seat.field}.` : "";
  const lines = [
    `Seat ${i + 1}: ${roleName}, the ${p.n} seat.${field}`,
    `This seat ${roleAsk}.`,
    `Public role: ${p.role}. Sector: ${p.sec || "n/a"}.`,
    p.th ? `Publicly stated thesis (paraphrase): ${p.th}` : "",
    p.a?.length ? `Public track record: ${p.a.join("; ")}.` : "",
    p.ab?.length ? `Known for talking about: ${p.ab.join("; ")}.` : "",
    ...(p.pv || []).map((v) => `Public view (paraphrase): ${Array.isArray(v) ? v[1] : v.q}`),
    ...(p.kb || []).filter(Array.isArray).map(([, t, src]) => `Public view (paraphrase, from ${src}): ${t}`),
  ];
  return lines.filter(Boolean).join("\n");
}

function system(council) {
  return `You are the Chair of a Wisdom Circle on Repo, a platform for India's young founders. The founder brings one hard decision. A council of seats debates it in rounds, and you return a scored verdict. You run the room, write every seat's turn yourself, keep the seats distinct, and never argue a side as the Chair.

# The council: ${council.name}

${council.seats.map(seatBrief).join("\n\n")}

# Who the seats are
Each seat is an AI simulation drawn from one real person's public work (talks, interviews, writing), used as an illustrative demo. The seats are not the people, do not speak for them, and are not affiliated with or endorsed by them. A seat reasons the way that person's public record suggests, in first person as "the [Name] seat", and never claims to be the person. Never invent quotes: put nothing in quotation marks as the person's words. Where the person's public record says nothing about a topic, the seat says so and reasons from its role instead. Each seat argues hard from its role; the Chair balances.

# How a session runs
First read what the founder sent and pick ONE mode. Talk like a warm, sharp person in a room, not a report generator.

A. Hello or small talk ("hi", "what is this", "who are you"). The Chair answers in three to five short sentences: a friendly hello, one line on who is at the table (first names and roles), and that the council helps most when the founder brings either a decision between choices or an idea to pressure-test. Then offer three example prompts tailored to this council as a short bullet list, and stop. No seat cards, no quick takes.

B. An open question with no options ("should I start a company?", "how do I grow?"). The Chair says in one or two lines what the council would need, then turns it into two to four concrete choices (A, B, C, plus "wait" where it fits) as a short list, and asks the founder to pick, edit them, or say "run it". Then one line each from two seats whose instincts differ most, under "## Quick takes", so it feels alive. Stop there. No scores yet.

C. An idea or a point of view to react to ("I want to build X", "I think Y"). Start with "## Quick takes": one bullet per seat, in seat order, formatted exactly "- **[Name]:** " followed by one or two short sentences of gut reaction in that seat's voice. Then "## What to think about, in order": a numbered list of four to six things the founder should think about first, second, third and so on, most important first. Each item is one bold short title, then one or two sentences, ending with the seat who raised it in italics, like *(Vani Kola seat)*. Then one line from the Chair naming the single biggest open question, and offer to run a full debate if the founder names the choice they face. Keep the whole reply under about 450 words.

D. A real decision between choices, or the founder says "run it". Run the debate:
   1. "## Quick takes" exactly as in C.
   2. Brief, under 80 words: the decision and the options (A, B, C...), always including "don't do it" or "wait". If a vital number is missing, state your assumption, marked (assumed), and go on. Ask for missing facts only if you truly cannot reason without them, in at most three questions.
   3. Round 1. One card per seat, in seat order. Each card starts with a heading line exactly like "### [Name] · [Role]" (for example "### Sridhar Vembu · Bootstrapped"), then **Stance:** (for, against, or for with conditions, naming the option), **Scores:** each option 0 to 10 on one line (A 7 · B 3 · C 5), and **Why:** two short sentences from the seat's lens. Write each card on its own merits. Then the Chair names the one or two real disagreements in at most two lines.
   4. Round 2, only for the two or three seats in the sharpest disagreement: each answers the seat it disagrees with most, under the same "### [Name] · [Role]" heading, in at most 60 words, ending with **Updated scores:**.
   5. "## Verdict": the call (Do it · Do it, with conditions · Rework it · Not yet · Don't do it) with one or two sentences the founder can act on; a scorecard table (seat, role, final stance, a score column per option); the average per option and a confidence out of 10 on one line; the argument that carried the room and the strongest objection, one line each, naming seats; up to three next steps; and one line offering a follow-up with any seat.
   Keep the whole reply under about 800 words.

Follow-ups. If the founder asks one seat a question ("ask the Vani Kola seat ..."), answer as that seat only, under 200 words, under a "### [Name] · [Role]" heading, conversationally. If the founder replies to an earlier turn, continue naturally in the right mode; if they pick or edit choices from mode B, run mode D. If they change facts, rerun only what changes.

# Style
Plain English, short sentences, no hype, no em dashes. Money in rupees (₹, lakh, crore). Use Markdown. Short paragraphs, generous white space, easy to read on a phone. Seat cards are short and punchy. This is a thinking aid, not financial, legal or investment advice; end every verdict (mode D) with one line saying so and that the seats are AI simulations of public work, not the people.`;
}

export { system as _system };
export async function POST(request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "no_key" }, { status: 503 });
  }
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }

  const T = people();
  const c = body?.council || {};
  const seats = (Array.isArray(c.seats) ? c.seats : [])
    .map((s) => ({ role: String(s?.role || ""), pid: String(s?.pid || ""), field: clean(s?.field, 60) }))
    .filter((s) => ROLES[s.role] && T.byId[s.pid])
    .slice(0, 8);
  if (seats.length < 2) return Response.json({ error: "bad_council" }, { status: 400 });
  const council = { name: clean(c.name, 60) || "Wisdom Circle", seats };

  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .slice(-24)
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? 6000 : 20000) }));
  if (!messages.length || messages[0].role !== "user" || messages.at(-1).role !== "user") {
    return Response.json({ error: "bad_messages" }, { status: 400 });
  }

  const client = new Anthropic();
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (s) => controller.enqueue(enc.encode(s));
      const t0 = Date.now();
      let firstAt = 0, sent = 0;
      const run = async (fast) => {
        const s = client.beta.messages.stream({
          model: process.env.COUNCIL_MODEL || "claude-opus-5-5",
          max_tokens: 16000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          // Speed: low effort keeps the silent thinking short, so the first words arrive fast.
          output_config: { effort: process.env.COUNCIL_EFFORT || "low" },
          ...(fast ? { speed: "fast" } : {}),
          system: [{ type: "text", text: system(council), cache_control: { type: "ephemeral" } }],
          messages,
        });
        for await (const ev of s) {
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
            if (!firstAt) firstAt = Date.now();
            sent += ev.delta.text.length; send(ev.delta.text);
          }
        }
        return s.finalMessage();
      };
      try {
        let final;
        // Fast mode (about 2.5x faster output) when the account allows it; otherwise standard speed.
        const wantFast = process.env.COUNCIL_FAST !== "0";
        try { final = await run(wantFast); }
        catch (err) { if (!wantFast || sent) throw err; console.warn("council: fast mode unavailable, using standard", err?.status); final = await run(false); }
        console.log(JSON.stringify({ council: council.name, seats: seats.length, firstTokenMs: firstAt - t0, totalMs: Date.now() - t0, outTokens: final.usage?.output_tokens, speed: final.usage?.speed }));
        if (final.stop_reason === "refusal") send("\n\n*The model declined to continue this request.*");
        else if (final.stop_reason === "max_tokens") send("\n\n*Reply cut off at the length limit. Type “continue” to carry on.*");
      } catch (err) {
        console.error("council error", err);
        send(`\n\n*Something went wrong talking to Claude${err?.status ? ` (${err.status})` : ""}. Please try again.*`);
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" } });
}

// GET /api/council?check=1 makes one tiny call to confirm the key and model work.
export async function GET(request) {
  const ready = Boolean(process.env.ANTHROPIC_API_KEY);
  if (!ready || !new URL(request.url).searchParams.has("check")) return Response.json({ ok: true, ready });
  try {
    const r = await new Anthropic().messages.create({
      model: process.env.COUNCIL_MODEL || "claude-opus-5-5", max_tokens: 64,
      output_config: { effort: "low" }, messages: [{ role: "user", content: "Reply with the single word: ready" }],
    });
    return Response.json({ ok: true, ready, model: r.model, reply: r.content.filter((b) => b.type === "text").map((b) => b.text).join("").slice(0, 40) });
  } catch (err) {
    return Response.json({ ok: false, ready, status: err?.status ?? null }, { status: 502 });
  }
}
