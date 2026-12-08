"use client";

import { useEffect, useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { AnimatePresence, motion } from "framer-motion";
import { Send, CheckCircle2, AlertCircle, Loader2, RotateCcw } from "lucide-react";

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "";
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "";
const AUTOREPLY_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID ?? "";
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 1000;
const COOLDOWN_MS = 20_000;
const COOLDOWN_KEY = "contact:lastSentAt";

const REASONS = ["Full-time role", "Freelance project", "Just saying hi"] as const;
type Reason = (typeof REASONS)[number];

type Status = "idle" | "sending" | "sent" | "error";
type Fields = { name: string; email: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email.";
  if (f.message.trim().length < 10)
    e.message = "Message should be at least 10 characters.";
  return e;
}

function readLastSent(): number {
  try {
    return Number(localStorage.getItem(COOLDOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

const inputClass =
  "w-full rounded-xl bg-slate-950/60 border px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-400/20";

export default function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [fields, setFields] = useState<Fields>({ name: "", email: "", message: "" });
  const [reason, setReason] = useState<Reason>(REASONS[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [honeypot, setHoneypot] = useState("");
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // Tick the cooldown (survives page reloads via localStorage).
  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, COOLDOWN_MS - (Date.now() - readLastSent()));
      setCooldownLeft(Math.ceil(left / 1000));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const update = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status === "error") setStatus("idle");
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (cooldownLeft > 0 || status === "sending") return;

    // Bots fill hidden fields; silently pretend success.
    if (honeypot) {
      setStatus("sent");
      return;
    }

    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      console.error("EmailJS env variables are missing.");
      setStatus("error");
      return;
    }

    const params = {
      name: fields.name.trim(),
      email: fields.email.trim(),
      message: fields.message.trim(),
      reason,
    };

    setStatus("sending");
    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, params, { publicKey: PUBLIC_KEY });

      // Auto-reply to the sender; never block success on it.
      if (AUTOREPLY_TEMPLATE_ID) {
        emailjs
          .send(SERVICE_ID, AUTOREPLY_TEMPLATE_ID, params, { publicKey: PUBLIC_KEY })
          .catch((err) => console.warn("Auto-reply failed:", err));
      }

      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        /* private mode: cooldown just won't persist */
      }
      setCooldownLeft(COOLDOWN_MS / 1000);
      setStatus("sent");
      setFields({ name: "", email: "", message: "" });
      setReason(REASONS[0]);
    } catch (err) {
      console.error("EmailJS send failed:", err);
      setStatus("error");
    }
  }

  const border = (key: keyof Fields) =>
    errors[key] ? "border-red-400/60" : "border-slate-700";

  const remaining = MAX_MESSAGE - fields.message.length;

  return (
    <div className="relative w-full text-left">
      <AnimatePresence mode="wait">
        {status === "sent" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35 }}
            className="flex min-h-[420px] flex-col items-center justify-center gap-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-8 text-center"
            role="status"
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
              className="relative"
            >
              <span className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" />
              <CheckCircle2 size={64} className="relative text-emerald-400" />
            </motion.div>
            <div className="space-y-2">
              <h4 className="text-2xl font-bold text-white">Message sent!</h4>
              <p className="text-slate-400">
                Thanks for reaching out. I&apos;ll get back to you soon.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              disabled={cooldownLeft > 0}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-5 py-2 text-sm text-slate-200 transition hover:border-emerald-400/60 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={14} />
              {cooldownLeft > 0 ? `Send another in ${cooldownLeft}s` : "Send another"}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Honeypot: hidden from people, visible to bots */}
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <fieldset>
              <legend className="mb-2 block text-xs font-medium text-slate-400">
                I&apos;m reaching out about
              </legend>
              <div className="flex flex-wrap gap-2">
                {REASONS.map((r) => {
                  const active = r === reason;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReason(r)}
                      aria-pressed={active}
                      className={`rounded-full border px-4 py-1.5 text-sm transition ${
                        active
                          ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                          : "border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cf-name" className="mb-1.5 block text-xs font-medium text-slate-400">
                  Name
                </label>
                <input
                  id="cf-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={fields.name}
                  onChange={(e) => update("name")(e.target.value)}
                  className={`${inputClass} ${border("name")}`}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="cf-email" className="mb-1.5 block text-xs font-medium text-slate-400">
                  Email
                </label>
                <input
                  id="cf-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={fields.email}
                  onChange={(e) => update("email")(e.target.value)}
                  className={`${inputClass} ${border("email")}`}
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="cf-message" className="block text-xs font-medium text-slate-400">
                  Message
                </label>
                <span
                  className={`text-xs tabular-nums ${
                    remaining < 50 ? "text-amber-400" : "text-slate-500"
                  }`}
                >
                  {fields.message.length} / {MAX_MESSAGE}
                </span>
              </div>
              <textarea
                id="cf-message"
                rows={5}
                maxLength={MAX_MESSAGE}
                placeholder="Tell me about the role or project..."
                value={fields.message}
                onChange={(e) => update("message")(e.target.value)}
                className={`${inputClass} ${border("message")} resize-y`}
                aria-invalid={!!errors.message}
              />
              {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message}</p>}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={status === "sending" || cooldownLeft > 0}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-emerald-400 text-slate-950 rounded-full font-semibold transition hover:bg-emerald-300 hover:shadow-lg hover:shadow-emerald-400/25 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-none"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Sending...
                  </>
                ) : cooldownLeft > 0 ? (
                  <>Wait {cooldownLeft}s</>
                ) : (
                  <>
                    <Send size={16} /> Send Message
                  </>
                )}
              </button>

              <div aria-live="polite" className="text-sm">
                {status === "error" && (
                  <p className="flex items-center gap-2 text-red-400">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>
                      Couldn&apos;t send right now. Please email me at{" "}
                      <a href={`mailto:${fallbackEmail}`} className="underline">
                        {fallbackEmail}
                      </a>
                      .
                    </span>
                  </p>
                )}
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
