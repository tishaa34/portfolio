import { lazy, Suspense, useEffect, useState } from "react";
import { about, currentlyLearning, profile, projects, skills, type Project } from "./data";
import { GithubMark, SkillIcon } from "./components/Icon";

const DeskScene = lazy(() => import("./components/DeskScene"));

const sections = ["skills", "projects", "about", "contact"] as const;

function readTheme(): boolean {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export default function App() {
  const [dark, setDark] = useState(readTheme);
  const [zoom, setZoom] = useState(0);
  const [diving, setDiving] = useState(false);

  // "Explore": fly the camera into the monitor, then hand off to the page.
  const explore = (e: React.MouseEvent) => {
    e.preventDefault();
    setDiving(true);
    setTimeout(() => {
      document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => setDiving(false), 800);
    }, 900);
  };
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  useEffect(() => {
    const onScroll = () => {
      setZoom(window.scrollY / window.innerHeight);
      let current = "";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className="nav">
        <a href="#top" className="logo">
          {profile.name}
        </a>
        <div className="nav-links">
          {sections.map((s) => (
            <a key={s} href={`#${s}`} className={active === s ? "active" : ""}>
              {s === "about" ? "About Me" : s[0].toUpperCase() + s.slice(1)}
            </a>
          ))}
          <button className="theme-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">
            {dark ? "☀" : "☾"}
          </button>
        </div>
      </nav>

      <header id="top" className="hero">
        <div className="scene">
          <Suspense fallback={<div className="scene-loading">Setting up the desk…</div>}>
            <DeskScene dark={dark} zoom={diving ? 1 : zoom} />
          </Suspense>
        </div>
        <div className="hero-copy">
          <a href="#skills" className="btn btn-primary explore" onClick={explore}>
            {/* Lucide "rotate-3d" icon (ISC license) */}
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2" />
              <path d="m15.194 13.707 3.814 1.86-1.86 3.814" />
              <path d="M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4" />
            </svg>
            Explore
          </a>
        </div>
      </header>

      <main>
        <section id="skills">
          <h2>Skills</h2>
          <div className="skills-grid">
            {skills.map((s, i) => (
              <div className="skill" key={s.name} style={{ animationDelay: `${i * 30}ms` }} title={s.name}>
                <SkillIcon skill={s} dark={dark} />
                <span>{s.name}</span>
              </div>
            ))}
          </div>
          <p className="learning">
            Currently learning: <strong>{currentlyLearning}</strong>
          </p>
        </section>

        <section id="projects">
          <h2>Projects</h2>
          <div className="projects">
            {projects.map((p, i) => (
              <ProjectCard key={p.title} p={p} flip={i % 2 === 1} />
            ))}
          </div>
        </section>

        <section id="about">
          <h2>About Me</h2>
          <div className="about">
            <div className="about-card">
              <div className="avatar">TD</div>
              <p className="script">{profile.name}</p>
              <p className="muted">{profile.role} @ {profile.company}</p>
              <p className="muted small">{profile.location}</p>
              <div className="about-links">
                <a className="btn btn-dark" href={profile.github} target="_blank" rel="noreferrer">
                  <GithubMark /> GitHub
                </a>
                {profile.linkedin && (
                  <a className="btn btn-dark" href={profile.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                )}
                {profile.resume && (
                  <a className="btn btn-primary" href={profile.resume} target="_blank" rel="noreferrer">
                    View Resume
                  </a>
                )}
              </div>
            </div>
            <div className="about-text">
              {about.map((para) => (
                <p key={para.slice(0, 20)}>{para}</p>
              ))}
              <div className="highlight">
                🏆 Third runner-up, <strong>Odoo Hackathon 2026</strong>
              </div>
            </div>
          </div>
        </section>

        <section id="contact">
          <h2>Contact</h2>
          <ContactForm />
        </section>
      </main>

      <footer>
        © {new Date().getFullYear()} {profile.name} · Built with React &amp; Three.js
      </footer>
    </>
  );
}

function ProjectCard({ p, flip }: { p: Project; flip: boolean }) {
  const [tab, setTab] = useState<"built" | "hard">("built");
  return (
    <article className={`project ${flip ? "flip" : ""}`} style={{ ["--accent" as string]: p.accent }}>
      <div className="project-visual">
        <div className="project-links">
          {p.links?.map((l) => (
            <a key={l.href} className="btn btn-primary btn-sm" href={l.href} target="_blank" rel="noreferrer">
              Visit ↗
            </a>
          ))}
          {p.repo && (
            <a className="btn btn-dark btn-sm" href={p.repo} target="_blank" rel="noreferrer">
              <GithubMark /> Repository
            </a>
          )}
        </div>
        <div className="mock">
          <div className="mock-bar">
            <i />
            <i />
            <i />
          </div>
          <div className="mock-body">
            <span className="mock-title">{p.title}</span>
            {p.stats && (
              <div className="mock-stats">
                {p.stats.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            )}
            <div className="mock-stack">
              {p.stack.map((s) => (
                <code key={s}>{s}</code>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="project-info">
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "built"} className={tab === "built" ? "on" : ""} onClick={() => setTab("built")}>
            What I Built
          </button>
          <button role="tab" aria-selected={tab === "hard"} className={tab === "hard" ? "on" : ""} onClick={() => setTab("hard")}>
            Challenges
          </button>
        </div>
        <ul className="tab-panel">
          {(tab === "built" ? p.built : p.hard).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="kind">{p.kind}</p>
      </div>
    </article>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${msg}\n\n— ${name} (${email})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${name}`)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className="contact" onSubmit={send}>
      <label>
        Name
        <input required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Email
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="full">
        Message
        <textarea required rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} />
      </label>
      <button className="btn btn-primary full" type="submit">
        Send Message
      </button>
    </form>
  );
}
