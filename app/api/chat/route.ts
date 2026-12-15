import { buildReminder, buildSystemPrompt } from "@/lib/chatPrompt";
import { callOpenAI, fail, readChatRequest } from "@/lib/chatServer";

export const dynamic = "force-dynamic";

const MAX_REPLY_TOKENS = 600;

export async function POST(req: Request) {
  const { error, messages } = await readChatRequest(req);
  if (error) return error;
  if (messages[messages.length - 1].role !== "user") return fail("bad_request", 400);

  const alreadyInvited = messages.some(
    (m) => m.role === "assistant" && /\[\[[^\]]*lead/.test(m.content)
  );

  const upstream = await callOpenAI(
    {
      stream: true,
      temperature: 0.4,
      max_tokens: MAX_REPLY_TOKENS,
      messages: [
        { role: "system", content: buildSystemPrompt() },
        ...messages,
        { role: "system", content: buildReminder(alreadyInvited) },
      ],
    },
    req.signal
  );
  if (!upstream) return fail("upstream", 502);

  // Turn OpenAI's event stream into plain text chunks.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const toText = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const data = line.startsWith("data:") ? line.slice(5).trim() : "";
        if (!data || data === "[DONE]") continue;
        try {
          const text = JSON.parse(data).choices?.[0]?.delta?.content;
          if (text) controller.enqueue(encoder.encode(text));
        } catch {
          /* skip a malformed event */
        }
      }
    },
  });

  return new Response(upstream.body!.pipeThrough(toText), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}