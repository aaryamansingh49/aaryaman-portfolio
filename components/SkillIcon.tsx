import type { IconType } from "react-icons";
import {
  SiJavascript,
  SiTypescript,
  SiHtml5,
  SiCss,
  SiCplusplus,
  SiReact,
  SiRedux,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiMysql,
  SiRedis,
  SiGit,
  SiGithub,
  SiDocker,
  SiPostman,
  SiFirebase,
  SiJsonwebtokens,
  SiVite,
} from "react-icons/si";
import { Cloud, Sparkles, Network, Database, Mail, Layers } from "lucide-react";

type Entry = { icon: IconType | typeof Cloud; color: string };

// Matched against the start of the (lower-cased) skill name.
const ICONS: [string, Entry][] = [
  ["javascript", { icon: SiJavascript, color: "#F7DF1E" }],
  ["typescript", { icon: SiTypescript, color: "#3178C6" }],
  ["html", { icon: SiHtml5, color: "#E34F26" }],
  ["css", { icon: SiCss, color: "#1572B6" }],
  ["c++", { icon: SiCplusplus, color: "#00599C" }],
  ["react", { icon: SiReact, color: "#61DAFB" }],
  ["redux", { icon: SiRedux, color: "#764ABC" }],
  ["tailwind", { icon: SiTailwindcss, color: "#06B6D4" }],
  ["node", { icon: SiNodedotjs, color: "#5FA04E" }],
  ["express", { icon: SiExpress, color: "#E2E8F0" }],
  ["mongodb", { icon: SiMongodb, color: "#47A248" }],
  ["postgres", { icon: SiPostgresql, color: "#4169E1" }],
  ["mysql", { icon: SiMysql, color: "#4479A1" }],
  ["redis", { icon: SiRedis, color: "#FF4438" }],
  ["github", { icon: SiGithub, color: "#E2E8F0" }],
  ["git", { icon: SiGit, color: "#F05032" }],
  ["docker", { icon: SiDocker, color: "#2496ED" }],
  ["postman", { icon: SiPostman, color: "#FF6C37" }],
  ["firebase", { icon: SiFirebase, color: "#FFCA28" }],
  ["jwt", { icon: SiJsonwebtokens, color: "#E2E8F0" }],
  ["vite", { icon: SiVite, color: "#A855F7" }],
  ["aws", { icon: Cloud, color: "#FF9900" }],
  ["llm", { icon: Sparkles, color: "#34D399" }],
  ["rag", { icon: Sparkles, color: "#34D399" }],
  ["rest", { icon: Network, color: "#34D399" }],
  ["emailjs", { icon: Mail, color: "#F97316" }],
  ["global state", { icon: Layers, color: "#34D399" }],
  ["sql", { icon: Database, color: "#94A3B8" }],
];

export default function SkillIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  const match = ICONS.find(([prefix]) => key.startsWith(prefix));
  if (!match) return null;
  const { icon: Icon, color } = match[1];
  return <Icon size={14} color={color} aria-hidden="true" className="shrink-0" />;
}
