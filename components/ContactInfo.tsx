"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Phone, Github, Linkedin, Copy, Check, ArrowUpRight } from "lucide-react";

type Props = {
  email: string;
  phone: string;
  github?: string;
  linkedin?: string;
};

const rowClass =
  "group flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-emerald-400/40";

const iconBox =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400 transition group-hover:bg-emerald-400/20";

export default function ContactInfo({ email, phone, github, linkedin }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Older browsers: fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const socials = [
    github && { href: github, icon: Github, label: "GitHub", sub: github.replace(/^https?:\/\/(www\.)?/, "") },
    linkedin && { href: linkedin, icon: Linkedin, label: "LinkedIn", sub: "Connect with me" },
  ].filter(Boolean) as { href: string; icon: typeof Github; label: string; sub: string }[];

  return (
    <div className="space-y-3 text-left">
      {/* Email with copy */}
      <div className={rowClass}>
        <a href={`mailto:${email}`} className="flex min-w-0 flex-1 items-center gap-4">
          <span className={iconBox}>
            <Mail size={20} />
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-slate-500">Email</span>
            <span className="block truncate text-sm text-slate-200 group-hover:text-emerald-300 transition">
              {email}
            </span>
          </span>
        </a>
        <button
          type="button"
          onClick={copyEmail}
          aria-label="Copy email address"
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 text-slate-400 transition hover:border-emerald-400/60 hover:text-emerald-300"
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Check size={16} className="text-emerald-400" />
              </motion.span>
            ) : (
              <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Copy size={16} />
              </motion.span>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {copied && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -top-8 right-0 whitespace-nowrap rounded-md bg-emerald-400 px-2 py-1 text-xs font-medium text-slate-950"
              >
                Copied!
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Phone */}
      <a href={`tel:${phone.replace(/\s/g, "")}`} className={rowClass}>
        <span className={iconBox}>
          <Phone size={20} />
        </span>
        <span>
          <span className="block text-xs text-slate-500">Phone</span>
          <span className="block text-sm text-slate-200 group-hover:text-emerald-300 transition">{phone}</span>
        </span>
      </a>

      {/* Socials */}
      {socials.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {socials.map(({ href, icon: Icon, label, sub }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${rowClass} justify-between`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className={iconBox}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-200">{label}</span>
                  <span className="block truncate text-xs text-slate-500">{sub}</span>
                </span>
              </span>
              <ArrowUpRight
                size={16}
                className="shrink-0 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400"
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
