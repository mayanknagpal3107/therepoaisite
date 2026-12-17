// Billionaires Boardroom runner.
// Loads the skill package in api/_lib/boardroom-skill/ exactly as shipped (no edits)
// and runs it with the package's own single-chat protocol, the same way the
// Claude chat app runs an uploaded skill. Streams the Chair's reply as plain text.
//
// Needs one environment variable in Vercel: ANTHROPIC_API_KEY.
// Optional: BOARDROOM_MODEL (default claude-opus-5-5), BOARDROOM_EFFORT (default medium).

import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "api", "_lib", "boardroom-skill");
const FILES = [
  "SKILL.md",
  "NOTICE.md",
  "references/single-chat.md",
  "references/seats.md",
  "references/round-prompts.md",
  "references/scoring.md",
  "references/report-template.md",
  "seats/nandan.md",
  "seats/kunal.md",
  "seats/deepinder.md",
  "seats/shantanu.md",
  "seats/falguni.md",
  "seats/harsh.md",
  "seats/nikhil.md",
];

let PACKAGE; // built once per warm instance
function skillPackage() {
  if (!PACKAGE) {
    PACKAGE = FILES.map(
      (f) => `<file path="${f}">\n${readFileSync(path.join(ROOT, f), "utf8")}\n</file>`,
    ).join("\n\n");
  }
  return PACKAGE;
}

const RUNTIME = `You are running inside a web chat page. This page is called "Wisdom Circle". The skill "billionaires-boardroom" is installed and active for this whole conversation, and its files are loaded in full below, so you never need to open or search for them. Follow SKILL.md and the single-chat protocol in references/single-chat.md exactly. Format replies in Markdown. This page has no file downloads: when the user asks for the full report, write it in the chat; the page has a "Save as PDF" button.`;

const MAX_TURNS = 40;
const MAX_CHARS = 20000;

export async function POST(request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "no_key", message: "ANTHROPIC_API_KEY is not set in Vercel for this deployment." }, { status: 503 });
  }

  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }
  const raw = Array.isArray(body?.messages) ? body.messages.slice(-MAX_TURNS) : [];
  const messages = raw
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  if (!messages.length || messages[0].role !== "user" || messages.at(-1).role !== "user") {
    return Response.json({ error: "bad_messages" }, { status: 400 });
  }

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (s) => controller.enqueue(encoder.encode(s));
      try {
        const s = client.beta.messages.stream({
          model: process.env.BOARDROOM_MODEL || "claude-opus-5-5",
          max_tokens: 32000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: process.env.BOARDROOM_EFFORT || "medium" },
          system: [
            { type: "text", text: RUNTIME },
            // The package is ~170K tokens and identical on every request: cache it.
            { type: "text", text: skillPackage(), cache_control: { type: "ephemeral" } },
          ],
          messages,
        });
        for await (const ev of s) {
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") send(ev.delta.text);
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") send("\n\n_The model declined to continue this request._");
        else if (final.stop_reason === "max_tokens") send("\n\n_Reply cut off at the length limit. Type “continue” to carry on._");
      } catch (err) {
        const status = err?.status ? ` (${err.status})` : "";
        console.error("boardroom error", err);
        send(`\n\n_Something went wrong talking to Claude${status}. Please try again._`);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}

// GET /api/boardroom?check=1 makes one tiny call to confirm the key and model work.
export async function GET(request) {
  const ready = Boolean(process.env.ANTHROPIC_API_KEY);
  if (!ready || !new URL(request.url).searchParams.has("check")) return Response.json({ ok: true, ready });
  try {
    const r = await new Anthropic().messages.create({
      model: process.env.BOARDROOM_MODEL || "claude-opus-5-5", max_tokens: 64,
      output_config: { effort: "low" }, messages: [{ role: "user", content: "Reply with the single word: ready" }],
    });
    return Response.json({ ok: true, ready, model: r.model, reply: r.content.filter((b) => b.type === "text").map((b) => b.text).join("").slice(0, 40) });
  } catch (err) {
    return Response.json({ ok: false, ready, status: err?.status ?? null, error: String(err?.message || err).slice(0, 200) }, { status: 502 });
  }
}
