"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Copy,
  FileSearch,
  FolderKanban,
  Languages,
  Moon,
  Sparkles,
  Square,
  SquarePen,
  Sun,
  UserRoundPlus,
  X,
} from "lucide-react";

import resumeData from "@/data/resume.json";
import ChatLeadForm from "@/components/ChatLeadForm";
import Robot, { RobotFace } from "@/components/Robot";
import { MAX_INPUT, MAX_TURNS, type ChatMessage } from "@/lib/chatTypes";

const { basics } = resumeData;
const THEME_KEY = "chat:theme";
const GREETED_KEY = "chat:greeted";
const GREETING_DELAY_MS = 4000;
/** On phones the robot's bubble hides again so it doesn't cover the page. */
const SPEAK_MS = 4500;

/** What the robot says while each page section is on screen. */
const DEFAULT_PROMPT = "Ask my AI";
const SECTION_PROMPTS: Record<string, string> = {
  experience: "Curious about my work?",
  projects: "Ask about these projects",
  skills: "Match me to your job",
  education: DEFAULT_PROMPT,
  contact: "Quick question? Ask me",
};

const GREETING_REPLIES = [
  { label: "I'm hiring", question: "Hi, I'm hiring. Could you be a good fit for my team?" },
  { label: "I have a project", question: "Hi, I have a project in mind. Can you help?" },
  { label: "Just looking around", question: "Hi, I'm just looking around. What should I see first?" },
];

const SUGGESTIONS = [
  { icon: Sparkles, text: "What's your experience with AI?" },
  { icon: FolderKanban, text: "Tell me about your best project" },
  { icon: BriefcaseBusiness, text: "Are you open to work?" },
  { icon: Languages, text: "Aap kaunsi technologies use karte ho?" },
];

const LINKS: Record<string, { label: string; href: string }> = {
  resume: { label: "View resume", href: "/Resume.pdf" },
  projects: { label: "See projects", href: "#projects" },
  contact: { label: "Contact form", href: "#contact" },
  linkedin: { label: "LinkedIn", href: basics.linkedin },
  github: { label: "GitHub", href: basics.github },
};

const ERRORS: Record<string, string> = {
  rate_limited: "That's a lot of questions in a short time. Please try again in a few minutes",
  default: "I couldn't reply just now. Please try again",
};

/** Splits "text [[resume,lead]]" into the text and its button names. */
function splitReply(raw: string) {
  const at = raw.indexOf("[[");
  if (at === -1) return { text: raw.replace(/\[$/, "").trimEnd(), actions: [] as string[] };
  const names = raw.slice(at + 2).split("]]")[0].split(",").map((s) => s.trim().toLowerCase());
  const actions = raw.includes("]]", at) ? names.filter((n) => n === "lead" || n in LINKS) : [];
  return { text: raw.slice(0, at).trimEnd(), actions: [...new Set(actions)].slice(0, 3) };
}

const TOKEN_RE = /(\*\*[^*\n]+\*\*|https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

/** Renders bold text, links and email addresses; everything else stays text. */
function renderInline(text: string): ReactNode[] {
  return text.split(TOKEN_RE).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const isLink = part.startsWith("http");
    const url = part.replace(/[.,;:!?]+$/, "");
    return (
      <Fragment key={i}>
        <a
          href={isLink ? url : `mailto:${url}`}
          target={isLink ? "_blank" : undefined}
          rel={isLink ? "noopener noreferrer" : undefined}
          className="text-(--chat-accent) underline underline-offset-2"
        >
          {url}
        </a>
        {part.slice(url.length)}
      </Fragment>
    );
  });
}

/** Lines become paragraphs; "- " lines become bullets. */
function renderReply(text: string) {
  return text.split("\n").map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />;
    const bullet = line.match(/^\s*[-•]\s+(.*)/);
    if (!bullet) return <p key={i}>{renderInline(line)}</p>;
    return (
      <div key={i} className="flex gap-2.5 py-0.5">
        <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-(--chat-accent)" />
        <span className="min-w-0">{renderInline(bullet[1])}</span>
      </div>
    );
  });
}

type Theme = "dark" | "light";

const THEMES: Record<Theme, CSSProperties> = {
  dark: {
    "--chat-bg": "#0b1220",
    "--chat-raised": "#141d2e",
    "--chat-line": "#243045",
    "--chat-text": "#e6ebf2",
    "--chat-muted": "#93a1b5",
    "--chat-accent": "#34d399",
    "--chat-on-accent": "#04150f",
    colorScheme: "dark",
  } as CSSProperties,
  light: {
    "--chat-bg": "#ffffff",
    "--chat-raised": "#f1f5f9",
    "--chat-line": "#d9e0e9",
    "--chat-text": "#14202f",
    "--chat-muted": "#56657a",
    "--chat-accent": "#047857",
    "--chat-on-accent": "#ffffff",
    colorScheme: "light",
  } as CSSProperties,
};

function readTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-(--chat-accent)";
const iconButton = `flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-(--chat-muted) transition-colors hover:bg-(--chat-raised) hover:text-(--chat-text) ${focusRing}`;
const actionClass = `inline-flex items-center gap-1.5 rounded-full border border-(--chat-line) px-3 py-1.5 text-[13px] font-medium text-(--chat-text) transition-colors hover:border-(--chat-accent) hover:text-(--chat-accent) ${focusRing}`;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text.replace(/\*\*/g, ""));
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
      aria-label={copied ? "Copied" : "Copy reply"}
      title="Copy"
      className={`flex h-7 w-7 items-center justify-center rounded-full text-(--chat-muted) transition-colors hover:text-(--chat-text) ${focusRing}`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

function ChatPanel({
  messages,
  setMessages,
  firstQuestion,
  startWithJd,
  onClose,
}: {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  /** Sent as soon as the panel opens, when the visitor picked a greeting reply. */
  firstQuestion: string;
  /** Opens on the job description box instead of the chat box. */
  startWithJd: boolean;
  onClose: () => void;
}) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showLead, setShowLead] = useState(false);
  const [jdMode, setJdMode] = useState(startWithJd);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const followRef = useRef(true);

  useEffect(() => {
    // On touch screens this would open the keyboard over the chat.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    return () => abortRef.current?.abort();
  }, []);

  // Phone keyboards cover fixed elements, so lift the panel above them.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const root = document.documentElement.style;
    const fit = () => {
      if (view.scale > 1.01) return; // pinch zoom, not a keyboard
      const covered = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      root.setProperty("--keyboard", `${covered}px`);
      root.setProperty("--visible-height", `${view.height}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      root.removeProperty("--keyboard");
      root.removeProperty("--visible-height");
    };
  }, []);

  // Follow new text unless the visitor has scrolled up to read.
  useEffect(() => {
    const list = listRef.current;
    if (list && followRef.current) list.scrollTop = list.scrollHeight;
  }, [messages, showLead, error, busy]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode: the choice just won't be remembered */
    }
  }

  async function ask(question: string) {
    const content = question.trim();
    if (!content || busy) return;

    const history: ChatMessage[] = [...messages, { role: "user", content }];
    followRef.current = true;
    setMessages(history);
    setInput("");
    setJdMode(false);
    setError("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let reply = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-MAX_TURNS) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "default");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("default");
    } catch (err) {
      if (controller.signal.aborted) return;
      // Put the question back so it can be sent again.
      if (!reply.trim()) {
        setMessages(messages);
        setInput(content);
      }
      setError(ERRORS[(err as Error).message] ?? ERRORS.default);
    } finally {
      if (abortRef.current === controller) setBusy(false);
    }
  }

  // Deferred so a remount cancels it instead of asking twice.
  useEffect(() => {
    if (!firstQuestion) return;
    const id = setTimeout(() => ask(firstQuestion), 0);
    return () => clearTimeout(id);
    // Only on open; "ask" changes on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function reset() {
    abortRef.current?.abort();
    abortRef.current = null;
    followRef.current = true;
    setMessages([]);
    setBusy(false);
    setError("");
    setShowLead(false);
    setJdMode(false);
    inputRef.current?.focus();
  }

  function openJd() {
    setJdMode(true);
    inputRef.current?.focus();
  }

  function closeJd() {
    setJdMode(false);
    setInput("");
    inputRef.current?.focus();
  }

  function openLead() {
    followRef.current = true;
    setShowLead(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  function handleSent(name: string) {
    followRef.current = true;
    setShowLead(false);
    setMessages((m) => [
      ...m,
      {
        role: "assistant",
        content: `Thanks, ${name}! I've got your details and I'll get back to you soon. Meanwhile, feel free to ask me anything else. [[resume,linkedin]]`,
      },
    ]);
  }

  const lastIndex = messages.length - 1;
  const waiting = busy && messages[lastIndex]?.role === "user";

  return (
    <motion.div
      role="dialog"
      aria-label={`Chat with ${basics.name}'s AI assistant`}
      style={THEMES[theme]}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`fixed inset-x-3 bottom-[calc(0.75rem+var(--keyboard,0px))] z-50 flex max-h-[calc(var(--visible-height,100dvh)-1.5rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-(--chat-line) bg-(--chat-bg) text-(--chat-text) shadow-2xl shadow-black/50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[420px] ${
        // Before the first message the panel is only as tall as its content.
        messages.length > 0 ? "h-[min(560px,72dvh)] sm:h-[min(680px,calc(100dvh-3rem))]" : ""
      }`}
    >
      <header className="flex items-center gap-1 px-4 pt-4 pb-3">
        <RobotFace className="mr-2 w-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{basics.name}</p>
          <p className="truncate text-xs text-(--chat-muted)">AI assistant</p>
        </div>
        {messages.length > 0 && (
          <button type="button" onClick={reset} aria-label="Start a new chat" title="New chat" className={iconButton}>
            <SquarePen size={17} />
          </button>
        )}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Light theme" : "Dark theme"}
          className={iconButton}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button type="button" onClick={onClose} aria-label="Close chat" title="Close" className={iconButton}>
          <X size={19} />
        </button>
      </header>

      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-3 text-[15px] leading-relaxed [scrollbar-width:thin]"
      >
        {messages.length === 0 && (
          <div className="space-y-5 pt-1">
            <div>
              <p className="text-xl leading-snug sm:text-2xl font-semibold text-balance">
                Hi! What would you like to know about {basics.name.split(" ")[0]}?
              </p>
              <p className="mt-2 text-sm text-(--chat-muted)">Ask in any language.</p>
            </div>
            <div className="divide-y divide-(--chat-line) overflow-hidden rounded-2xl border border-(--chat-line)">
              {SUGGESTIONS.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => ask(text)}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none transition-colors hover:bg-(--chat-raised) focus-visible:bg-(--chat-raised)"
                >
                  <Icon size={17} className="shrink-0 text-(--chat-accent)" />
                  <span className="flex-1">{text}</span>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-(--chat-muted) transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => {
          if (m.role === "user") {
            return (
              <p
                key={i}
                className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap wrap-anywhere rounded-3xl rounded-br-lg bg-(--chat-accent) px-4 py-2.5 text-(--chat-on-accent)"
              >
                {m.content.length > 300 ? `${m.content.slice(0, 300).trimEnd()}…` : m.content}
              </p>
            );
          }
          const { text, actions } = splitReply(m.content);
          const done = !(busy && i === lastIndex);
          return (
            <div key={i} className="flex gap-3">
              <RobotFace className="mt-0.5 w-8 self-start" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="wrap-anywhere">{renderReply(text)}</div>
                {done && (
                  <div className="flex flex-wrap items-center gap-2">
                    {actions.map((a) =>
                      a === "lead" ? (
                        <button key={a} type="button" onClick={openLead} className={actionClass}>
                          <UserRoundPlus size={14} /> Share your details
                        </button>
                      ) : (
                        <a
                          key={a}
                          href={LINKS[a].href}
                          target={LINKS[a].href.startsWith("#") ? undefined : "_blank"}
                          rel="noopener noreferrer"
                          onClick={LINKS[a].href.startsWith("#") ? onClose : undefined}
                          className={actionClass}
                        >
                          {LINKS[a].label}
                        </a>
                      )
                    )}
                    <CopyButton text={text} />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {waiting && (
          <div role="status" className="flex items-center gap-3">
            <RobotFace className="w-8" />
            <span className="sr-only">Typing</span>
            <span aria-hidden="true" className="flex gap-1">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-(--chat-muted)"
                />
              ))}
            </span>
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-2xl border border-(--chat-line) px-4 py-3 text-sm">
            {error}, or email{" "}
            <a href={`mailto:${basics.email}`} className="text-(--chat-accent) underline underline-offset-2">
              {basics.email}
            </a>
            .
          </p>
        )}
        {showLead && (
          <ChatLeadForm
            messages={messages}
            fallbackEmail={basics.email}
            onSent={handleSent}
            onClose={() => setShowLead(false)}
          />
        )}
      </div>

      <form onSubmit={handleSubmit} className="px-3 pt-2 pb-3">
        {jdMode && (
          <div className="flex items-center justify-between gap-2 px-1 pb-2 text-[13px]">
            <button
              type="button"
              onClick={closeJd}
              className={`flex items-center gap-1.5 rounded-full py-1 pr-2 font-medium text-(--chat-accent) ${focusRing}`}
            >
              <ArrowLeft size={15} /> Back to chat
            </button>
            <span className="text-xs tabular-nums text-(--chat-muted)">
              {input.length} / {MAX_INPUT}
            </span>
          </div>
        )}
        <div className="rounded-3xl border border-(--chat-line) bg-(--chat-raised) p-2 transition-colors focus-within:border-(--chat-accent)">
          <textarea
            ref={inputRef}
            rows={jdMode ? 5 : 1}
            maxLength={MAX_INPUT}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(input);
              }
            }}
            aria-label={jdMode ? "Job description" : "Your message"}
            placeholder={jdMode ? "Paste the job description" : "Ask about my work, skills or projects"}
            className={`block field-sizing-content max-h-40 w-full resize-none bg-transparent px-2.5 pt-1.5 pb-2 text-base outline-none [scrollbar-width:thin] placeholder:text-(--chat-muted) sm:text-[15px] ${jdMode ? "min-h-32" : ""}`}
          />
          <div className="flex items-center gap-1">
            {!jdMode && (
              <button
                type="button"
                onClick={openJd}
                className={`flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] text-(--chat-muted) transition-colors hover:text-(--chat-text) ${focusRing}`}
              >
                <FileSearch size={16} /> Match a job
              </button>
            )}
            <span className="flex-1" />
            {busy ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                aria-label="Stop reply"
                title="Stop"
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-(--chat-text) text-(--chat-bg) ${focusRing}`}
              >
                <Square size={13} fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                title="Send"
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-(--chat-accent) text-(--chat-on-accent) transition-opacity disabled:opacity-35 ${focusRing}`}
              >
                <ArrowUp size={19} strokeWidth={2.4} />
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-(--chat-muted)">
          AI replies can be wrong. Messages are processed by OpenAI.
        </p>
      </form>
    </motion.div>
  );
}

/** Small message that pops up beside the launcher, once per visit. */
function Greeting({ onReply, onDismiss }: { onReply: (question: string) => void; onDismiss: () => void }) {
  return (
    <motion.div
      role="status"
      style={THEMES.dark}
      initial={{ opacity: 0, y: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="fixed right-5 bottom-32 z-40 w-[min(320px,calc(100vw-2.5rem))] origin-bottom-right rounded-3xl rounded-br-lg border border-(--chat-line) bg-(--chat-bg) p-4 text-(--chat-text) shadow-2xl shadow-black/60"
    >
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full text-(--chat-muted) transition-colors hover:text-(--chat-text) ${focusRing}`}
      >
        <X size={16} />
      </button>
      <p className="pr-7 text-[15px] leading-snug font-semibold">
        Hi, welcome! <span aria-hidden="true">👋</span>
      </p>
      <p className="mt-1 text-sm leading-relaxed text-(--chat-muted)">
        I&apos;m {basics.name.split(" ")[0]}&apos;s AI assistant. What brings you here?
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {GREETING_REPLIES.map(({ label, question }) => (
          <button key={label} type="button" onClick={() => onReply(question)} className={actionClass}>
            {label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [firstQuestion, setFirstQuestion] = useState("");
  const [section, setSection] = useState("");
  const [speaking, setSpeaking] = useState(false);
  // Kept here so the conversation survives closing the panel.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const openedRef = useRef(false);

  useEffect(() => {
    const id = setTimeout(() => {
      if (openedRef.current) return;
      try {
        if (sessionStorage.getItem(GREETED_KEY)) return;
        sessionStorage.setItem(GREETED_KEY, "1");
      } catch {
        /* private mode: greet on every load */
      }
      setGreeting(true);
    }, GREETING_DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  // Track the section in the middle of the screen; "" while at the top.
  useEffect(() => {
    let last = "";
    let timer: ReturnType<typeof setTimeout> | undefined;
    const enter = (id: string) => {
      if (id === last) return;
      last = id;
      setSection(id);
      setSpeaking(true);
      clearTimeout(timer);
      timer = setTimeout(() => setSpeaking(false), SPEAK_MS);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((e) => e.isIntersecting);
        if (current) enter(current.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const id of Object.keys(SECTION_PROMPTS)) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    const onScroll = () => {
      if (window.scrollY < 200) enter("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const prompt = SECTION_PROMPTS[section] ?? DEFAULT_PROMPT;

  function openChat(question = "") {
    openedRef.current = true;
    setGreeting(false);
    setFirstQuestion(question);
    setOpen(true);
  }

  return (
    <>
      <AnimatePresence>
        {greeting && !open && <Greeting onReply={openChat} onDismiss={() => setGreeting(false)} />}
      </AnimatePresence>
      {!open && (
        <button
          type="button"
          onClick={() => openChat()}
          aria-label={`${prompt} (AI assistant)`}
          className="group fixed right-5 bottom-4 z-40 flex items-end gap-1 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {!greeting && (
            <motion.span
              key={prompt}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className={`mb-9 rounded-2xl rounded-br-sm border border-slate-600 bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xl shadow-black/50 transition-colors group-hover:border-emerald-400 sm:mb-12 sm:block ${speaking ? "" : "hidden"}`}>
              {prompt}
            </motion.span>
          )}
          <Robot eager={greeting} className="w-[76px] drop-shadow-[0_8px_16px_rgb(0_0_0/0.5)] sm:w-24" />
        </button>
      )}
      <AnimatePresence>
        {open && (
          <ChatPanel
            messages={messages}
            setMessages={setMessages}
            firstQuestion={firstQuestion}
            startWithJd={section === "skills" && !firstQuestion}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
