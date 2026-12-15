"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Download,
  Code,
  Cpu,
  Award,
  Briefcase,
  GraduationCap,
  Github,
  Linkedin,
  ChevronDown,
  Heart,
  Languages as LanguagesIcon,
  Send,
  ArrowUp,
} from "lucide-react";

import resumeData from "@/data/resume.json";
import ContactForm from "@/components/ContactForm";
import ContactInfo from "@/components/ContactInfo";
import Navbar from "@/components/Navbar";
import BackToTop from "@/components/BackToTop";
import ChatBot from '@/components/ChatBot';
import SkillIcon from "@/components/SkillIcon";

const { basics } = resumeData;

/** Small "code editor" card shown beside the hero text. */
function HeroCodeCard() {
  const lines: { key: string; value: string }[] = [
    { key: "role", value: `"${basics.title}"` },
    { key: "frontend", value: `["React.js", "Redux", "Tailwind"]` },
    { key: "backend", value: `["Node.js", "Express.js", "REST"]` },
    { key: "databases", value: `["MongoDB", "PostgreSQL", "Redis"]` },
    { key: "ai", value: `["LLM Integration", "RAG", "AI Agents"]` },
    { key: "location", value: `"${basics.location}"` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 1 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="relative w-full max-w-md"
    >
      <div className="absolute -inset-4 rounded-3xl bg-linear-to-br from-emerald-400/20 via-transparent to-blue-500/20 blur-2xl" />
      <div className="relative rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-black/40 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-950/60">
          <span className="h-3 w-3 rounded-full bg-red-400/80" />
          <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-3 text-xs text-slate-500 font-mono">developer.ts</span>
        </div>
        <pre className="p-5 text-[13px] leading-7 font-mono overflow-x-auto text-left">
          <code>
            <span className="text-blue-400">const</span>{" "}
            <span className="text-emerald-300">developer</span>{" "}
            <span className="text-slate-400">=</span>{" "}
            <span className="text-slate-300">{"{"}</span>
            {"\n"}
            {lines.map((l, i) => (
              <motion.span
                key={l.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.6 + i * 0.18 }}
              >
                {"  "}
                <span className="text-sky-300">{l.key}</span>
                <span className="text-slate-400">: </span>
                <span className="text-amber-200">{l.value}</span>
                <span className="text-slate-500">,</span>
                {"\n"}
              </motion.span>
            ))}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 + lines.length * 0.18 }}
            >
              <span className="text-slate-300">{"};"}</span>
              <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-emerald-400/80 animate-[blink_1s_step-end_infinite]" />
            </motion.span>
          </code>
        </pre>
      </div>
    </motion.div>
  );
}

const PROJECT_BULLETS_SHOWN = 2;

const cardClass =
  "spotlight rounded-2xl bg-slate-900/80 border border-slate-800 transition duration-300 hover:border-emerald-400/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/5";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6 },
};

/** fadeUp with a small stagger so cards in a row arrive one after another. */
const reveal = (i: number) => ({
  ...fadeUp,
  transition: { duration: 0.6, delay: (i % 3) * 0.12 },
});

const heroContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

/** Feed the mouse position to the .spotlight card under the cursor. */
function handleSpotlight(e: React.MouseEvent<HTMLElement>) {
  const card = (e.target as HTMLElement).closest<HTMLElement>(".spotlight");
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  card.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

/** "Heading: description" -> bold heading + description */
function Bullet({ text }: { text: string }) {
  const idx = text.indexOf(": ");
  const hasHeading = idx > 0 && idx < 70;

  return (
    <li className="flex gap-3 text-left">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
      <span>
        {hasHeading ? (
          <>
            <strong className="font-semibold text-slate-200">
              {text.slice(0, idx)}:
            </strong>{" "}
            {text.slice(idx + 2)}
          </>
        ) : (
          text
        )}
      </span>
    </li>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <motion.h3
        {...fadeUp}
        className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3"
      >
        <Icon className="text-emerald-400" /> {children}
      </motion.h3>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        className="mx-auto md:mx-0 h-0.5 w-16 origin-left rounded-full bg-linear-to-r from-emerald-400 to-blue-400"
      />
    </div>
  );
}

type Project = (typeof resumeData.projects)[number];

function ProjectCard({ proj, index }: { proj: Project; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = proj.bullets.length > PROJECT_BULLETS_SHOWN;
  const bullets = expanded
    ? proj.bullets
    : proj.bullets.slice(0, PROJECT_BULLETS_SHOWN);

  return (
    <motion.div {...reveal(index)} className={`${cardClass} p-8 flex flex-col`}>
      <div className="flex items-start justify-between gap-4">
        <h4 className="text-xl font-bold text-white text-left">{proj.title}</h4>

        {proj.links.length > 0 && (
          <a
            href={proj.links[0]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${proj.title}`}
            className="shrink-0 text-slate-400 hover:text-emerald-400 transition"
          >
            <ExternalLink size={20} />
          </a>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        {proj.stack.map((tech, i) => (
          <span
            key={tech + i}
            className="px-3 py-1 text-xs bg-emerald-400/10 text-emerald-300 rounded-full"
          >
            {tech}
          </span>
        ))}
      </div>

      <ul className="space-y-3 text-sm text-slate-400 mt-5 leading-relaxed">
        {bullets.map((bullet, i) => (
          <Bullet key={i} text={bullet} />
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 self-start flex items-center gap-1 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition"
        >
          {expanded
            ? "Show less"
            : `Read more (${proj.bullets.length - PROJECT_BULLETS_SHOWN})`}
          <ChevronDown
            size={16}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </motion.div>
  );
}

export default function Portfolio() {
  const contactLinks = [
    { href: `mailto:${basics.email}`, icon: Mail, label: basics.email },
    {
      href: `tel:${basics.phone.replace(/\s/g, "")}`,
      icon: Phone,
      label: basics.phone,
    },
    basics.github && { href: basics.github, icon: Github, label: "GitHub" },
    basics.linkedin && {
      href: basics.linkedin,
      icon: Linkedin,
      label: "LinkedIn",
    },
  ].filter(Boolean) as {
    href: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    label: string;
  }[];

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <BackToTop />
      <ChatBot />

      <main
        id="top"
        onMouseMove={handleSpotlight}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-12 md:px-12 md:py-20 space-y-32"
      >
        {/* HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-10 items-center min-h-[70vh]">
        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="min-w-0 flex flex-col items-center md:items-start justify-center space-y-8 text-center md:text-left"
        >
          <div className="space-y-4">
            <motion.span
              variants={heroItem}
              className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium text-emerald-300 bg-emerald-400/10 border border-emerald-400/30 rounded-full"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Open to opportunities
            </motion.span>

            <motion.h2
              variants={heroItem}
              className="text-emerald-400 font-mono text-sm md:text-base"
            >
              {basics.title}
            </motion.h2>

            <motion.h1
              variants={heroItem}
              className="text-5xl md:text-7xl font-extrabold text-shimmer pb-2"
            >
              {basics.name}
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="max-w-2xl text-lg text-slate-400 mx-auto md:mx-0 leading-relaxed"
            >
              {basics.summary}
            </motion.p>
          </div>

          {/* BUTTONS */}
          <motion.div
            variants={heroItem}
            className="flex flex-col sm:flex-row sm:flex-wrap gap-3 justify-center md:justify-start"
          >
            <a
              href="#projects"
              className="px-6 py-3 whitespace-nowrap text-center bg-emerald-400 text-slate-950 rounded-full font-semibold hover:bg-emerald-300 hover:shadow-lg hover:shadow-emerald-400/25 hover:scale-[1.03] active:scale-95 transition"
            >
              View Projects
            </a>

            <a
              href="/Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 whitespace-nowrap border border-slate-700 text-white rounded-full flex items-center gap-2 justify-center hover:border-emerald-400/60 hover:text-emerald-300 transition"
            >
              <ExternalLink size={16} /> View Resume
            </a>

            <a
              href="/Resume.pdf"
              download
              className="px-6 py-3 whitespace-nowrap border border-slate-700 text-white rounded-full flex items-center gap-2 justify-center hover:border-emerald-400/60 hover:text-emerald-300 transition"
            >
              <Download size={16} /> Download Resume
            </a>
          </motion.div>

          {/* CONTACT */}
          <motion.div
            variants={heroItem}
            className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-3 text-sm text-slate-400 pt-8 border-t border-slate-800 w-full"
          >
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-emerald-400" />
              {basics.location}
            </span>

            {contactLinks.map(({ href, icon: Icon, label }) => (
              <a
                key={href}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="flex items-center gap-2 hover:text-emerald-400 transition"
              >
                <Icon size={16} className="text-emerald-400" />
                {label}
              </a>
            ))}
          </motion.div>
        </motion.div>

        <div className="min-w-0 flex justify-center lg:justify-end">
          <HeroCodeCard />
        </div>
        </section>

        {/* EXPERIENCE (timeline) */}
        <section id="experience" className="space-y-12 scroll-mt-24">
          <SectionTitle icon={Briefcase}>Work Experience</SectionTitle>

          <div className="relative border-l border-slate-800 ml-2 space-y-10">
            {resumeData.experience.map((exp, idx) => (
              <motion.div key={idx} {...reveal(idx)} className="relative pl-8">
                <span className="absolute -left-[7px] top-8 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-4 ring-slate-950" />

                <div className={`${cardClass} p-8`}>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-left">
                    <div>
                      <h4 className="text-xl font-bold text-white">
                        {exp.company}
                      </h4>
                      <p className="text-emerald-300/90 text-sm">
                        {exp.position} · {exp.location}
                      </p>
                    </div>
                    <p className="text-slate-500 text-sm font-mono">
                      {exp.dates}
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2 text-sm text-slate-400 leading-relaxed">
                    {exp.bullets.map((bullet, i) => (
                      <Bullet key={i} text={bullet} />
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="space-y-12 scroll-mt-24">
          <SectionTitle icon={Code}>Featured Projects</SectionTitle>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {resumeData.projects.map((proj, idx) => (
              <ProjectCard key={proj.title} proj={proj} index={idx} />
            ))}
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="space-y-12 scroll-mt-24">
          <SectionTitle icon={Cpu}>Technical Skills</SectionTitle>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumeData.skills.map((skillGroup, idx) => (
              <motion.div
                key={idx}
                {...reveal(idx)}
                className={`${cardClass} p-6 text-center md:text-left`}
              >
                <h4 className="text-sm font-semibold text-emerald-300 mb-4 uppercase tracking-wide">
                  {skillGroup.category}
                </h4>

                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {skillGroup.items.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-slate-200 rounded-md text-sm"
                    >
                      <SkillIcon name={skill} />
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* EDUCATION & CERTIFICATIONS */}
        <section id="education" className="scroll-mt-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="flex flex-col gap-8">
              <SectionTitle icon={GraduationCap}>Education</SectionTitle>

              <div className="flex-1 flex flex-col gap-4">
                {resumeData.education.map((edu, idx) => (
                  <motion.div
                    key={idx}
                    {...reveal(idx)}
                    className={`${cardClass} flex-1 p-6 text-left flex flex-col justify-center`}
                  >
                    <h4 className="text-lg font-bold text-white">
                      {edu.degree}
                    </h4>
                    <p className="text-emerald-400 text-sm">
                      {edu.institution} | {edu.dates}
                    </p>
                    <p className="text-slate-400 text-sm">{edu.location}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <SectionTitle icon={Award}>Certifications</SectionTitle>

              <ul className="flex-1 flex flex-col gap-4">
                {resumeData.certifications.map((cert, idx) => (
                  <motion.li
                    key={idx}
                    {...reveal(idx)}
                    className={`${cardClass} flex-1 p-6 flex items-center gap-3 text-left text-slate-300`}
                  >
                    <Award size={18} className="shrink-0 text-emerald-400" />
                    <span>{cert}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* EXTRA */}
        <section className="-mt-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {resumeData.extra.map((ex, idx) => {
              const Icon = /language/i.test(ex.category) ? LanguagesIcon : Heart;
              return (
                <motion.div
                  key={idx}
                  {...reveal(idx)}
                  className={`${cardClass} p-6 flex flex-col sm:flex-row sm:items-center gap-4 text-left`}
                >
                  <h4 className="flex items-center gap-2 shrink-0 sm:w-48 text-sm font-semibold text-emerald-300 uppercase tracking-wide">
                    <Icon size={18} className="text-emerald-400" />
                    {ex.category}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {ex.items.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 bg-slate-800 text-slate-200 rounded-md text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* CONTACT */}
        <motion.section
          id="contact"
          {...fadeUp}
          className="scroll-mt-24 rounded-3xl border border-emerald-400/20 bg-linear-to-br from-emerald-400/10 via-slate-900/60 to-blue-500/10 p-6 sm:p-10 md:p-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-14">
            <div className="space-y-8 text-center lg:text-left">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium text-emerald-300 bg-emerald-400/10 border border-emerald-400/30 rounded-full">
                  <Send size={12} /> Get in touch
                </span>
                <h3 className="text-3xl md:text-4xl font-bold text-white">
                  Let&apos;s build something together
                </h3>
                <p className="text-slate-400">
                  Open to full-time roles and freelance work. Drop a message
                  and I&apos;ll get back to you.
                </p>
              </div>

              <ContactInfo
                email={basics.email}
                phone={basics.phone}
                github={basics.github}
                linkedin={basics.linkedin}
              />
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-950/50 p-6 sm:p-8">
              <ContactForm fallbackEmail={basics.email} />
            </div>
          </div>
        </motion.section>

        <footer className="-mt-16 border-t border-slate-800 pt-8 pb-10">
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-6">
            <p className="text-sm text-slate-500">
              <span className="text-emerald-400">©</span>{" "}
              <span className="text-slate-400">{new Date().getFullYear()}</span>{" "}
              <span className="font-semibold text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-emerald-400 to-teal-300">
                {basics.name}
              </span>
              <span className="text-slate-500">. All rights reserved.</span>
            </p>

            <div className="flex items-center gap-3">
              {contactLinks
                .filter(({ icon }) => icon !== Phone)
                .map(({ href, icon: Icon, label }) => (
                  <a
                    key={href}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    aria-label={label.includes("@") ? "Email" : label}
                    title={label.includes("@") ? "Email" : label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-800 text-slate-400 transition hover:border-emerald-400/50 hover:text-emerald-400 hover:-translate-y-0.5"
                  >
                    <Icon size={18} />
                  </a>
                ))}

              <span className="mx-1 h-6 w-px bg-slate-800" aria-hidden="true" />

              <a
                href="#top"
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-slate-400 transition hover:text-emerald-400"
              >
                <ArrowUp size={16} /> Top
              </a>
            </div>
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}
