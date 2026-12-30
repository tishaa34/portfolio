import {
  siDocker,
  siExpress,
  siFastify,
  siJest,
  siNextdotjs,
  siTailwindcss,
  siGit,
  siGithub,
  siJavascript,
  siKeycloak,
  siMediapipe,
  siMongodb,
  siNestjs,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPrisma,
  siPytest,
  siPython,
  siReact,
  siRedis,
  siTensorflow,
  siTypescript,
  siZoho,
} from "simple-icons";
import type { Skill } from "../data";

// Named imports keep the bundle small. Add an icon here when you add a skill to data.ts.
const ICONS: Record<string, { path: string; hex: string }> = {
  siGit, siJavascript, siKeycloak, siMediapipe, siMongodb, siNestjs, siNodedotjs, siPostgresql,
  siDocker, siExpress, siFastify, siJest, siNextdotjs, siTailwindcss,
  siPostman, siPrisma, siPytest, siPython, siReact, siRedis, siTensorflow, siTypescript, siZoho,
};

export function SkillIcon({ skill, dark }: { skill: Skill; dark: boolean }) {
  const icon = skill.icon ? ICONS[skill.icon] : undefined;
  if (!icon) {
    return (
      <span className="aws-badge" aria-hidden>
        <small>AWS</small>
        {skill.label}
      </span>
    );
  }
  // Very dark brand colours disappear in dark mode — lift them.
  const tooDark = parseInt(icon.hex, 16) < 0x333333;
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill={dark && tooDark ? "#e2e8f0" : `#${icon.hex}`}>
      <path d={icon.path} />
    </svg>
  );
}

export function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <path d={siGithub.path} />
    </svg>
  );
}
