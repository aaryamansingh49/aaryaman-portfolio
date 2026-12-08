"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FileText } from "lucide-react";

export const NAV_LINKS = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [active, setActive] = useState<string>("");
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  // Highlight the section currently in the middle band of the screen.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((s) => observer.observe(s));

    // Clear highlight when back at the hero.
    const onScroll = () => {
      if (window.scrollY < 200) setActive("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
      <nav className="max-w-6xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="text-xl font-bold text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-emerald-400 shrink-0"
        >
          AS.
        </a>

        <div className="flex items-center gap-5 min-w-0">
          <div className="flex items-center gap-5 overflow-x-auto text-sm [scrollbar-width:none]">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative whitespace-nowrap py-1 transition ${
                    isActive
                      ? "text-emerald-400"
                      : "text-slate-400 hover:text-emerald-400"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-0.5 left-0 right-0 h-px bg-emerald-400"
                    />
                  )}
                </a>
              );
            })}
          </div>

          <a
            href="/Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex shrink-0 items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-emerald-300 border border-emerald-400/40 rounded-full hover:bg-emerald-400/10 transition"
          >
            <FileText size={14} /> Resume
          </a>
        </div>
      </nav>

      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="absolute bottom-0 left-0 right-0 h-0.5 origin-left bg-linear-to-r from-blue-400 to-emerald-400"
      />
    </header>
  );
}
