export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Longest single message; long enough for a pasted job description. */
export const MAX_INPUT = 6000;
/** How many recent messages are sent with each question. */
export const MAX_TURNS = 12;
