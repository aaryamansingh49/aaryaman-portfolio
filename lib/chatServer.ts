import { MAX_INPUT, MAX_TURNS, type ChatMessage } from "@/lib/chatTypes";

const MAX_HISTORY_CHARS = 16_000;

// Best effort: each server instance keeps its own counters. The hard cost
// limit is the prepaid balance on the OpenAI account.
const WINDOW_MS = 10 * 60_000;
const PER_IP_LIMIT = 20;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length < PER_IP_LIMIT) recent.push(now);
  else {
    hits.set(ip, recent);
    return true;
  }
  hits.set(ip, recent);
  return false;
}

function clientIp(req: Request) {
  return (
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns the trimmed conversation, or null if it is not valid. */
function parseMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const messages: ChatMessage[] = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (
      !m ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" ||
      !m.content.trim() ||
      m.content.length > MAX_INPUT
    ) {
      return null;
    }
    messages.push({ role: m.role, content: m.content });
  }

  // Drop the oldest turns until the conversation is small enough.
  let total = messages.reduce((n, m) => n + m.content.length, 0);
  while (messages.length > 1 && total > MAX_HISTORY_CHARS) {
    total -= messages.shift()!.content.length;
  }
  return messages;
}

export const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Shared checks for the chat routes: origin, key, body and rate limit. */
export async function readChatRequest(req: Request) {
  if (!isSameOrigin(req)) return { error: fail("forbidden", 403) };
  if (!process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY is not set.");
    return { error: fail("not_configured", 503) };
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const messages = parseMessages(body?.messages);
  if (!body || !messages) return { error: fail("bad_request", 400) };
  if (isRateLimited(clientIp(req))) return { error: fail("rate_limited", 429) };
  return { body, messages };
}

/** Calls the OpenAI chat API. Returns null when it fails. */
export async function callOpenAI(payload: Record<string, unknown>, signal: AbortSignal) {
  const baseUrl = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", ...payload }),
      signal,
    });
    if (res.ok && res.body) return res;
    // Log the status only; error bodies can echo part of the key.
    console.error("OpenAI returned status", res.status);
  } catch (err) {
    console.error("OpenAI request failed:", (err as Error).name);
  }
  return null;
}
