"use client";

import { useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { Loader2, X } from "lucide-react";

import { MAX_TURNS, type ChatMessage } from "@/lib/chatTypes";

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "";
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "";
const AUTOREPLY_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID ?? "";
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "w-full rounded-xl border border-(--chat-line) bg-(--chat-bg) px-3.5 py-2.5 text-base text-(--chat-text) placeholder:text-(--chat-muted) outline-none transition-colors focus:border-(--chat-accent) sm:text-sm";

/** Lets the AI name the enquiry; falls back so the email is never held up. */
async function describeEnquiry(messages: ChatMessage[], company: string, message: string) {
  try {
    const res = await fetch("/api/chat/reason", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.slice(-MAX_TURNS), company, message }),
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    if (res.ok && data.reason) return data as { reason: string; summary: string };
  } catch {
    /* use the fallback */
  }
  return { reason: company ? `Job opportunity: ${company}` : "Contact request", summary: "" };
}

type Props = {
  messages: ChatMessage[];
  fallbackEmail: string;
  onSent: (name: string) => void;
  onClose: () => void;
};

/** Collects a visitor's details, notifies the owner and emails the visitor. */
export default function ChatLeadForm({ messages, fallbackEmail, onSent, onClose }: Props) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    if (get("website")) return onClose(); // honeypot

    const name = get("name");
    const email = get("email");
    const company = get("company");
    const message = get("message");
    if (name.length < 2) return setError("Please enter your name.");
    if (!EMAIL_RE.test(email)) return setError("Please enter a valid email.");

    setError("");
    setSending(true);
    try {
      const { reason, summary } = await describeEnquiry(messages, company, message);
      const params = {
        name,
        email,
        company,
        reason,
        message: message || "(No message)",
        // Switches the auto-reply template to its "company" version.
        recruiter: company ? "yes" : "",
      };
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        summary ? { ...params, message: `${params.message}\n\nChat summary:\n${summary}` } : params,
        { publicKey: PUBLIC_KEY }
      );
      if (AUTOREPLY_TEMPLATE_ID) {
        emailjs
          .send(SERVICE_ID, AUTOREPLY_TEMPLATE_ID, params, { publicKey: PUBLIC_KEY })
          .catch((err) => console.warn("Follow-up email failed:", err));
      }
      onSent(name);
    } catch (err) {
      console.error("EmailJS send failed:", err);
      setError(`Couldn't send right now. Please email ${fallbackEmail}.`);
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-2.5 rounded-3xl border border-(--chat-line) bg-(--chat-raised) p-4"
    >
      <div className="flex items-center justify-between pl-1">
        <p className="font-semibold">Share your details</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="flex h-8 w-8 items-center justify-center rounded-full text-(--chat-muted) transition-colors hover:text-(--chat-text)"
        >
          <X size={17} />
        </button>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <input name="name" maxLength={80} autoComplete="name" aria-label="Your name" placeholder="Your name *" className={inputClass} />
      <input name="email" type="email" maxLength={120} autoComplete="email" aria-label="Your email" placeholder="Email *" className={inputClass} />
      <input name="company" maxLength={100} autoComplete="organization" aria-label="Company" placeholder="Company" className={inputClass} />
      <textarea name="message" rows={4} maxLength={1000} aria-label="Role or message" placeholder="Role or message" className={`${inputClass} block field-sizing-content max-h-72 min-h-24 resize-none [scrollbar-width:thin]`} />
      {error && (
        <p role="alert" className="px-1 text-sm">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-(--chat-accent) py-2.5 text-sm font-semibold text-(--chat-on-accent) transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {sending && <Loader2 size={15} className="animate-spin" />}
        {sending ? "Sending..." : "Send details"}
      </button>
      <p className="px-1 text-xs text-(--chat-muted)">
        Aaryaman gets your details and a chat summary. You get a follow-up email.
      </p>
    </form>
  );
}
