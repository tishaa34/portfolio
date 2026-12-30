import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { about, currentlyLearning, profile, projects, skills, type Project } from "./data";
import { GithubMark, SkillIcon } from "./components/Icon";

// Start downloading the 3D desk right away instead of waiting for React's first render.
const sceneModule = import("./components/scene/Scene");
sceneModule.catch(() => {}); // the still image stays if it can't load
const Scene = lazy(() => sceneModule);

const isMobile = () => window.matchMedia?.("(max-width: 768px), (pointer: coarse)").matches ?? false;

/** If the 3D scene fails (no WebGL, lost connection), keep the page and the still image. */
class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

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
  const [exploring, setExploring] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [mobile] = useState(isMobile);
  const [active, setActive] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const skillsRef = useRef<HTMLDivElement>(null);
  const [skillsIn, setSkillsIn] = useState(false);

  // Fade the skill tiles in the first time the grid scrolls into view.
  useEffect(() => {
    const el = skillsRef.current;
    if (!el || !("IntersectionObserver" in window)) return setSkillsIn(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSkillsIn(true);
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  useEffect(() => {
    const onScroll = () => {
      setZoom(Math.min(window.scrollY / window.innerHeight, 1));
      setHeroVisible(window.scrollY < window.innerHeight);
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
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          {sections.map((s) => (
            <a key={s} href={`#${s}`} className={`nav-link ${active === s ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              {s === "about" ? "About Me" : s[0].toUpperCase() + s.slice(1)}
            </a>
          ))}
        </div>
        <div className="nav-actions">
          <button className="theme-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">
            {dark ? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
          <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Open menu" aria-expanded={menuOpen}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      <header id="top" className="hero">
        <div className={`scene ${ready ? "ready" : ""} ${exploring ? "exploring" : ""}`}>
          {/* A still of the desk shows instantly; the live 3D version fades in over it. */}
          <div className="poster" />
          <div className="scene-3d">
            <SceneBoundary>
              <Suspense fallback={null}>
                <Scene dark={dark} exploring={exploring} scroll={zoom} mobile={mobile} visible={heroVisible} onReady={onReady} />
              </Suspense>
            </SceneBoundary>
          </div>
        </div>
        <div className="hero-copy">
          <button className={`btn btn-primary explore ${ready ? "" : "hidden"}`} onClick={() => setExploring((x) => !x)}>
            {exploring ? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              /* Lucide "rotate-3d" icon (ISC license) */
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2" />
                <path d="m15.194 13.707 3.814 1.86-1.86 3.814" />
                <path d="M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4" />
              </svg>
            )}
            {exploring ? "Stop exploring" : "Explore"}
          </button>
        </div>
      </header>

      <main>
        <section id="skills">
          <h2>Skills</h2>
          <div className={`skills-grid ${skillsIn ? "in" : ""}`} ref={skillsRef}>
            {skills.map((s, i) => (
              <div className="skill" key={s.name} style={{ animationDelay: `${i * 50}ms` }} tabIndex={0} aria-label={s.name}>
                <div className="skill-tile">
                  <SkillIcon skill={s} dark={dark} />
                </div>
                <span className="skill-name">{s.name}</span>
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
