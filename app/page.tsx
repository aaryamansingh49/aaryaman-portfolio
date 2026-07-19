"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Download,
  Code,
  Database,
  Layout,
  Award,
  Briefcase,
} from "lucide-react";

import resumeData from "@/data/resume.json";

export default function Portfolio() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="relative z-10 w-full max-w-6xl mx-auto px-6 py-12 md:px-12 md:py-24">
      <AnimatePresence>
        {loading && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400"
            >
              AS.
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-32"
        >
          {/* HERO */}
          <section className="flex flex-col items-center md:items-start justify-center min-h-[70vh] space-y-8 text-center md:text-left">
            <div className="space-y-4">
              <h2 className="text-emerald-400 font-mono text-sm md:text-base">
                {resumeData.basics.title}
              </h2>

              <h1 className="text-5xl md:text-7xl font-extrabold text-white">
                {resumeData.basics.name}
              </h1>

              <p className="max-w-2xl text-lg text-slate-400 mx-auto md:mx-0">
                {resumeData.basics.summary}
              </p>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <a
                href="#projects"
                className="px-8 py-3 bg-emerald-400 text-slate-950 rounded-full font-semibold"
              >
                View Projects
              </a>

              <a
                href="/resume.pdf"
                target="_blank"
                className="px-8 py-3 border border-slate-700 text-white rounded-full flex items-center gap-2 justify-center"
              >
                <ExternalLink size={16} /> View Resume
              </a>

              <a
                href="/resume.pdf"
                download
                className="px-8 py-3 border border-slate-700 text-white rounded-full flex items-center gap-2 justify-center"
              >
                <Download size={16} /> Download Resume
              </a>
            </div>

            {/* CONTACT */}
            <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-slate-400 pt-8 border-t border-slate-800 w-full">
              <span className="flex items-center gap-2">
                <MapPin size={16} className="text-emerald-400" />
                {resumeData.basics.location}
              </span>

              <span className="flex items-center gap-2">
                <Mail size={16} className="text-emerald-400" />
                {resumeData.basics.email}
              </span>

              <span className="flex items-center gap-2">
                <Phone size={16} className="text-emerald-400" />
                {resumeData.basics.phone}
              </span>
            </div>
          </section>

           {/* EXPERIENCE */}
          <section className="space-y-12">
            <h3 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3">
              <Briefcase className="text-emerald-400" /> Work Experience
            </h3>

            <div className="grid grid-cols-1 gap-6">
              {resumeData.experience.map((exp, idx) => (
                <div
                  key={idx}
                  className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center md:text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <h4 className="text-xl font-bold text-white">{exp.company}</h4>
                      <p className="text-slate-300 text-sm">
                        {exp.position} · {exp.location}
                      </p>
                    </div>
                    <p className="text-slate-500 text-sm">{exp.dates}</p>
                  </div>

                  <ul className="mt-4 space-y-2 text-sm text-slate-400 text-center md:text-left">
                    {exp.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* PROJECTS */}
          <section id="projects" className="space-y-12">
            <h3 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3 text-center md:text-left">
              <Code className="text-emerald-400" /> Featured Projects
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {resumeData.projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center md:text-left"
                >
                  <div className="flex justify-center md:justify-between items-center">
                    <h4 className="text-xl font-bold text-white">
                      {proj.title}
                    </h4>

                    {proj.links.length > 0 && (
                      <a href={proj.links[0]} target="_blank">
                        <ExternalLink size={20} />
                      </a>
                    )}
                  </div>

                  {/* STACK */}
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-4">
                    {proj.stack.map((tech, i) => (
                      <span
                        key={tech + i}
                        className="px-3 py-1 text-xs bg-emerald-400/10 text-emerald-300 rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* BULLETS */}
                  <ul className="space-y-2 text-sm text-slate-400 mt-4 text-center md:text-left">
                    {proj.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* SKILLS */}
          <section className="space-y-12 text-center md:text-left">
            <h3 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3">
              <Layout className="text-emerald-400" /> Technical Skills
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumeData.skills.map((skillGroup, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center md:text-left"
                >
                  <h4 className="text-sm font-semibold text-slate-300 mb-4">
                    {skillGroup.category}
                  </h4>

                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    {skillGroup.items.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-slate-800 text-slate-200 rounded-md text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

         

          {/* EDUCATION & CERTIFICATIONS */}
          <section className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-center md:text-left">
              {/* EDUCATION */}
              <div className="space-y-8">
                <h3 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3">
                  <Database className="text-emerald-400" /> Education
                </h3>

                <div className="space-y-6">
                  {resumeData.education.map((edu, idx) => (
                    <div key={idx}>
                      <h4 className="text-lg font-bold text-white">
                        {edu.degree}
                      </h4>

                      <p className="text-emerald-400 text-sm">
                        {edu.institution} | {edu.dates}
                      </p>

                      <p className="text-slate-400 text-sm">{edu.location}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* CERTIFICATIONS */}
              <div className="space-y-8">
                <h3 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-3">
                  <Award className="text-emerald-400" /> Certifications
                </h3>

                <ul className="space-y-4">
                  {resumeData.certifications.map((cert, idx) => (
                    <li key={idx} className="text-slate-300">
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

         
          <section className="pb-24 border-t border-slate-800 pt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-center md:text-left">
              {resumeData.extra.map((ex, idx) => (
                <div key={idx} className="space-y-4">
                  <h4 className="text-sm font-semibold text-slate-500 uppercase">
                    {ex.category}
                  </h4>

                  <p className="text-slate-300">{ex.items.join(" • ")}</p>
                </div>
              ))}
            </div>
          </section>
        </motion.div>
      )}
    </main>
  );
}
