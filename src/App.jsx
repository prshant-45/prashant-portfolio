import React, { useEffect, useRef, useState } from "react";
import {
  Mail, Phone, Linkedin, Github, Download, ExternalLink,
  Menu, X, MapPin, Award, ArrowUpRight, Sun, Moon
} from "lucide-react";

/* Content now lives in public/data.json. Edit it by hand, or use /admin.html on the live site. */
const BASE = import.meta.env.BASE_URL;
const asset = (p) => (/^(https?:|data:)/.test(p || "") ? p : BASE + (p || ""));
const lines = (v) => (Array.isArray(v) ? v : String(v || "").split("\n")).map((x) => x.trim()).filter(Boolean);
const csv = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => x.trim()).filter(Boolean);
const iconUrl = (i) =>
  /^(https?:|assets\/|data:)/.test(i)
    ? asset(i)
    : "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/" + i + "/" + i + "-original.svg";
const iconFallback = (e) => {
  const t = e.currentTarget;
  if (t.src.includes("-original")) t.src = t.src.replace("-original", "-plain");
  else t.style.display = "none";
};
const groupSkills = (list) => {
  const m = new Map();
  (list || []).forEach((s) => { if (!m.has(s.cat)) m.set(s.cat, []); m.get(s.cat).push(s); });
  return [...m].map(([cat, items]) => ({ cat, items }));
};

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

const CSS = `
  .pf-root[data-theme="light"]{
    --bg:#f4f6fb; --surface:#ffffff; --surface-2:#eef1f8; --border:#d8deec;
    --ink:#141a28; --muted:#55607a; --muted-dim:#8a94ab;
    --accent-dim:#3d5bd9; --warm:#b45309; --warm-soft:#fdebd3;
  }
  .pf-contact-item > div:last-child{ min-width:0; }
  .pf-contact-item .val{ overflow-wrap:anywhere; }
  .pf-skill-logo{ display:inline-flex; align-items:center; gap:7px; }
  .pf-skill-logo img{ width:16px; height:16px; background:#fff; border-radius:4px; padding:1px; flex:none; }
  .pf-root{
    --bg:#0e1015; --surface:#171a22; --surface-2:#1e2129; --border:#2a2e39;
    --ink:#eceef3; --muted:#8b92a6; --muted-dim:#565c6d;
    --accent:#5b7fff; --accent-dim:#3d5bd9; --warm:#f2a65a; --warm-soft:#3a2f22;
    --font-display:'Plus Jakarta Sans', ui-sans-serif, sans-serif;
    --font-body:'Inter', -apple-system, sans-serif;
    --font-mono:'JetBrains Mono', ui-monospace, monospace;
    background:var(--bg); color:var(--ink); font-family:var(--font-body);
    -webkit-font-smoothing:antialiased; min-height:100vh; scroll-behavior:smooth;
    position:relative; overflow-x:hidden;
  }
  .pf-root *{box-sizing:border-box;}
  @media (prefers-reduced-motion: reduce){ .pf-root *{ animation-duration:.001ms !important; transition-duration:.001ms !important; } }
  .pf-root a{color:inherit;}
  .pf-root ::selection{ background:var(--accent); color:#fff; }
  .pf-root a:focus-visible, .pf-root button:focus-visible{ outline:2px solid var(--accent); outline-offset:2px; border-radius:4px; }

  .pf-nav{ position:sticky; top:0; z-index:100; background:color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter:blur(10px); border-bottom:1px solid var(--border); }
  .pf-nav-inner{ max-width:1120px; margin:0 auto; padding:0 28px; height:66px; display:flex; align-items:center; justify-content:space-between; }
  .pf-logo{ display:flex; align-items:center; gap:10px; font-family:var(--font-display); font-weight:700; font-size:17px; }
  .pf-logo-mark{ width:32px; height:32px; border-radius:9px; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; font-family:var(--font-mono); font-size:12px; }
  .pf-nav-links{ display:flex; align-items:center; gap:26px; }
  .pf-nav-links button{ background:none; border:none; cursor:pointer; font-family:var(--font-body); font-size:14px; font-weight:500; color:var(--muted); padding:6px 0; position:relative; transition:color .15s ease; }
  .pf-nav-links button::after{ content:""; position:absolute; left:0; bottom:0; width:0; height:2px; background:var(--accent); transition:width .2s ease; }
  .pf-nav-links button:hover{ color:var(--ink); }
  .pf-nav-links button.active{ color:var(--ink); }
  .pf-nav-links button.active::after{ width:100%; }
  .pf-hamb{ display:none; background:none; border:none; color:var(--ink); cursor:pointer; padding:6px; }
  .pf-mmenu{ display:none; position:fixed; inset:66px 0 0 0; background:var(--bg); z-index:99; padding:10px 28px; flex-direction:column; }
  .pf-mmenu.open{ display:flex; }
  .pf-mmenu button{ background:none; border:none; text-align:left; font-family:var(--font-display); font-size:22px; font-weight:600; color:var(--ink); padding:16px 0; border-bottom:1px solid var(--border); cursor:pointer; }

  .pf-wrap{ max-width:1120px; margin:0 auto; padding:0 28px; }
  .pf-btn{ font-family:var(--font-body); font-size:14px; font-weight:600; padding:12px 20px; border-radius:10px; display:inline-flex; align-items:center; gap:8px; cursor:pointer; border:1px solid transparent; transition:transform .15s ease, box-shadow .15s ease, background .15s ease, border-color .15s ease; }
  .pf-btn:active{ transform:translateY(1px); }
  .pf-btn-primary{ background:var(--accent); color:#fff; }
  .pf-btn-primary:hover{ background:var(--accent-dim); box-shadow:0 12px 28px -8px rgba(91,127,255,.55); transform:translateY(-1px); }
  .pf-btn-ghost{ background:var(--surface); color:var(--ink); border-color:var(--border); }
  .pf-btn-ghost:hover{ border-color:var(--muted-dim); transform:translateY(-1px); }
  .pf-btn-sm{ padding:8px 14px; font-size:13px; border-radius:8px; }

  .pf-hero{ padding:76px 0 96px; position:relative; }
  .pf-glow{ position:absolute; border-radius:50%; filter:blur(70px); opacity:.35; pointer-events:none; z-index:0; }
  .pf-hero-grid{ display:grid; grid-template-columns:1.15fr .85fr; gap:56px; align-items:center; position:relative; z-index:1; }
  .pf-eyebrow{ font-family:var(--font-mono); font-size:12px; letter-spacing:.08em; text-transform:uppercase; color:var(--accent); background:rgba(91,127,255,0.12); display:inline-flex; align-items:center; gap:8px; padding:7px 13px; border-radius:99px; margin-bottom:24px; }
  .pf-eyebrow .dot{ width:6px; height:6px; border-radius:50%; background:#5be08a; }
  .pf-hero h1{ font-family:var(--font-display); font-size:clamp(36px,5.2vw,58px); line-height:1.06; font-weight:700; margin:0 0 8px; letter-spacing:-0.01em; }
  .pf-hero .role{ font-family:var(--font-display); font-size:clamp(17px,2vw,21px); color:var(--warm); font-weight:600; margin:0 0 20px; }
  .pf-hero p.pitch{ font-size:16px; line-height:1.75; color:var(--muted); max-width:54ch; margin:0 0 32px; }
  .pf-hero-actions{ display:flex; flex-wrap:wrap; gap:12px; margin-bottom:30px; }
  .pf-social{ display:flex; gap:12px; }
  .pf-social a{ width:40px; height:40px; border-radius:11px; background:var(--surface); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; color:var(--muted); transition:all .15s ease; }
  .pf-social a:hover{ color:var(--accent); border-color:var(--accent); transform:translateY(-2px); }

  .pf-photo-col{ display:flex; justify-content:center; position:relative; }
  .pf-photo-frame{ width:100%; max-width:320px; aspect-ratio:1/1; border-radius:26px; overflow:hidden; border:1px solid var(--border); position:relative; box-shadow:0 30px 60px -20px rgba(0,0,0,0.6); }
  .pf-photo-frame img{ width:100%; height:100%; object-fit:cover; display:block; }
  .pf-badge{ position:absolute; left:50%; bottom:-20px; transform:translateX(-50%); background:var(--surface); border:1px solid var(--border); border-radius:99px; padding:9px 18px; display:flex; align-items:center; gap:8px; font-family:var(--font-mono); font-size:12px; white-space:nowrap; box-shadow:0 14px 30px -14px rgba(0,0,0,0.7); }
  .pf-badge .dot{ width:7px; height:7px; border-radius:50%; background:#5be08a; }

  .pf-section{ padding:100px 0; position:relative; z-index:1; }
  .pf-section.alt{ background:var(--surface); border-top:1px solid var(--border); border-bottom:1px solid var(--border); }
  .pf-shead{ margin-bottom:46px; max-width:640px; }
  .pf-seye{ font-family:var(--font-mono); font-size:12px; letter-spacing:.1em; text-transform:uppercase; color:var(--accent); margin-bottom:10px; font-weight:600; }
  .pf-shead h2{ font-family:var(--font-display); font-size:clamp(26px,3.4vw,36px); margin:0; font-weight:700; }

  .pf-skills-grid{ display:grid; grid-template-columns:repeat(auto-fit, minmax(230px,1fr)); gap:18px; }
  .pf-skill-card{ background:var(--bg); border:1px solid var(--border); border-radius:16px; padding:22px; transition:border-color .2s ease, transform .2s ease; }
  .pf-skill-card:hover{ border-color:var(--accent-dim); transform:translateY(-3px); }
  .pf-skill-card h3{ font-family:var(--font-display); font-size:15px; margin:0 0 14px; display:flex; align-items:center; gap:9px; }
  .pf-skill-card h3 .sw{ width:9px; height:9px; border-radius:3px; background:var(--accent); display:inline-block; }
  .pf-skill-tags{ display:flex; flex-wrap:wrap; gap:8px; }
  .pf-skill-tag{ font-family:var(--font-mono); font-size:12px; background:var(--surface-2); border:1px solid var(--border); padding:6px 10px; border-radius:8px; color:var(--ink); }

  .pf-project-card{ background:var(--bg); border:1px solid var(--border); border-radius:22px; overflow:hidden; display:grid; grid-template-columns:.9fr 1.1fr; }
  .pf-project-visual{ position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:38px; min-height:300px;
    background:radial-gradient(circle at 18% 12%, rgba(255,255,255,0.24), transparent 46%), linear-gradient(155deg, var(--accent) 0%, var(--accent-dim) 100%); }
  .pf-project-visual::after{ content:""; position:absolute; inset:0; pointer-events:none;
    background-image:linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px);
    background-size:28px 28px; -webkit-mask-image:radial-gradient(circle at 50% 50%, #000 25%, transparent 78%); mask-image:radial-gradient(circle at 50% 50%, #000 25%, transparent 78%); }
  .pf-project-visual > img{ position:relative; z-index:1; width:100%; max-height:340px; object-fit:cover; border-radius:14px; box-shadow:0 26px 54px rgba(0,0,0,0.38); }
  .pf-mock{ position:relative; z-index:1; width:100%; max-width:380px; border-radius:14px; overflow:hidden; background:var(--surface); border:1px solid var(--border); box-shadow:0 28px 60px rgba(0,0,0,0.38); transform:rotate(-2deg); }
  .pf-mock-bar{ display:flex; align-items:center; gap:6px; padding:11px 14px; background:var(--surface-2); border-bottom:1px solid var(--border); }
  .pf-mock-bar i{ width:9px; height:9px; border-radius:50%; background:#ff6b6b; }
  .pf-mock-bar i:nth-child(2){ background:#ffbd4a; }
  .pf-mock-bar i:nth-child(3){ background:#4ade80; }
  .pf-mock-bar span{ flex:1; margin-left:10px; padding:3px 10px; border-radius:6px; background:var(--bg); color:var(--muted); font-family:var(--font-mono); font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pf-mock-body{ display:grid; gap:14px; padding:22px 22px 24px; }
  .pf-mock-title{ font-family:var(--font-display); font-weight:700; font-size:20px; line-height:1.2; color:var(--ink); }
  .pf-mock-lines{ display:grid; gap:8px; }
  .pf-mock-lines b{ display:block; height:8px; border-radius:4px; background:var(--border); }
  .pf-mock-lines b:nth-child(2){ width:84%; }
  .pf-mock-lines b:nth-child(3){ width:58%; }
  .pf-mock-chips{ display:flex; flex-wrap:wrap; gap:6px; }
  .pf-mock-chips span{ font-family:var(--font-mono); font-size:11px; padding:4px 9px; border-radius:99px; background:rgba(91,127,255,0.14); color:var(--accent); }
  .pf-project-visual.has-img{ padding:0; min-height:320px; }
  .pf-project-visual.has-img::after{ display:none; }
  .pf-project-visual.has-img::before{ content:""; position:absolute; inset:0; z-index:1; pointer-events:none; background:linear-gradient(to top, rgba(6,10,22,0.78) 0%, rgba(6,10,22,0) 55%); }
  .pf-project-visual.has-img > img{ position:absolute; inset:0; z-index:0; width:100%; height:100%; max-height:none; border-radius:0; box-shadow:none; object-fit:cover; }
  .pf-vchips{ position:absolute; z-index:2; left:20px; right:20px; bottom:18px; display:flex; flex-wrap:wrap; gap:8px; }
  .pf-vchips span{ font-family:var(--font-mono); font-size:11.5px; color:#fff; padding:5px 11px; border-radius:99px; background:rgba(255,255,255,0.16); border:1px solid rgba(255,255,255,0.28); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); }
  .pf-project-body{ padding:36px 38px; }
  .pf-project-tags{ display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
  .pf-project-tag{ font-family:var(--font-mono); font-size:11.5px; background:rgba(91,127,255,0.14); color:var(--accent); padding:5px 10px; border-radius:99px; }
  .pf-project-body h3{ font-family:var(--font-display); font-size:23px; margin:0 0 14px; }
  .pf-project-list{ margin:0 0 22px; padding:0; list-style:none; }
  .pf-project-list li{ position:relative; padding-left:22px; margin-bottom:11px; font-size:14.5px; line-height:1.65; color:var(--muted); }
  .pf-project-list li::before{ content:""; position:absolute; left:0; top:8px; width:7px; height:7px; border-radius:2px; background:var(--warm); }

  .pf-edu-grid{ display:grid; grid-template-columns:1.3fr 1fr; gap:20px; align-items:start; }
  .pf-timeline{ position:relative; }
  .pf-timeline::before{ content:""; position:absolute; left:9px; top:6px; bottom:6px; width:2px; background:var(--border); }
  .pf-t-item{ position:relative; padding:0 0 34px 42px; }
  .pf-t-item:last-child{ padding-bottom:0; }
  .pf-t-dot{ position:absolute; left:0; top:2px; width:20px; height:20px; border-radius:50%; background:var(--bg); border:3px solid var(--accent); }
  .pf-t-item.dim .pf-t-dot{ border-color:var(--muted-dim); }
  .pf-t-meta{ font-family:var(--font-mono); font-size:12px; color:var(--accent); font-weight:600; margin-bottom:5px; }
  .pf-t-title{ font-family:var(--font-display); font-size:18px; font-weight:600; margin:0 0 3px; }
  .pf-t-sub{ font-size:14px; color:var(--muted); margin:0 0 8px; }
  .pf-t-score{ display:inline-block; font-family:var(--font-mono); font-size:12px; background:rgba(91,127,255,0.14); color:var(--accent); padding:4px 10px; border-radius:99px; }

  .pf-cert-card{ background:var(--bg); border:1px solid var(--border); border-radius:16px; padding:22px; display:flex; align-items:center; gap:16px; margin-bottom:14px; }
  .pf-cert-icon{ width:44px; height:44px; border-radius:12px; background:var(--warm-soft); color:var(--warm); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .pf-cert-name{ font-family:var(--font-display); font-size:15.5px; font-weight:600; margin:0 0 2px; }
  .pf-cert-issuer{ font-size:13.5px; color:var(--muted); margin:0; }

  .pf-contact-grid{ display:grid; grid-template-columns:repeat(auto-fit, minmax(220px,1fr)); gap:16px; }
  .pf-contact-item{ background:var(--bg); border:1px solid var(--border); border-radius:16px; padding:22px; display:flex; align-items:center; gap:14px; transition:border-color .2s ease, transform .2s ease; }
  .pf-contact-item:hover{ border-color:var(--accent-dim); transform:translateY(-3px); }
  .pf-contact-icon{ width:42px; height:42px; border-radius:11px; background:rgba(91,127,255,0.14); color:var(--accent); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .pf-contact-item .lbl{ font-size:11.5px; color:var(--muted-dim); text-transform:uppercase; letter-spacing:.06em; font-family:var(--font-mono); margin-bottom:3px; }
  .pf-contact-item .val{ font-size:14.5px; font-weight:600; }
  .pf-contact-item a.val:hover{ color:var(--accent); }

  .pf-footer{ padding:32px 0; border-top:1px solid var(--border); }
  .pf-footer-inner{ display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; font-size:12.5px; color:var(--muted-dim); }

  .pf-reveal{ opacity:0; transform:translateY(16px); transition:opacity .55s ease, transform .55s ease; }
  .pf-reveal.in{ opacity:1; transform:translateY(0); }

  @media (max-width:900px){
    .pf-nav-links{ display:none; }
    .pf-hamb{ display:flex; }
    .pf-hero-grid{ grid-template-columns:1fr; gap:60px; }
    .pf-photo-col{ order:-1; }
    .pf-project-card{ grid-template-columns:1fr; }
    .pf-edu-grid{ grid-template-columns:1fr; }
  }
  @media (max-width:520px){
    .pf-wrap{ padding:0 20px; }
    .pf-nav-inner{ padding:0 20px; }
    .pf-section{ padding:72px 0; }
    .pf-hero{ padding:56px 0 90px; }
  }
`;

function useReveal() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(true)),
      { threshold: 0.1 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

function Reveal({ children }) {
  const [ref, inView] = useReveal();
  return (
    <div ref={ref} className={`pf-reveal${inView ? " in" : ""}`}>
      {children}
    </div>
  );
}

function Photo({ src, name }) {
  const [i, setI] = useState(0);
  const clean = (src || "assets/profile.jpg").split("?")[0];
  const q = (src || "").includes("?") ? "?" + src.split("?")[1] : "";
  const base = clean.replace(/\.[^./]+$/, "");
  const tries = [src || clean, ...["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"].map((e) => base + "." + e + q)];
  if (i >= tries.length) {
    const w = String(name || "?").trim().split(/\s+/);
    return (
      <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", fontSize: 72, fontWeight: 700, color: "var(--accent)", background: "var(--surface-2)" }}>
        {w[0][0]}{w.length > 1 ? w[w.length - 1][0] : ""}
      </div>
    );
  }
  return <img key={i} src={asset(tries[i])} alt={name} onError={() => setI(i + 1)} />;
}

function PortfolioView({ DATA, theme, setTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const node = document.getElementById(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const downloadResume = () => {
    const a = document.createElement("a");
    a.href = asset(DATA.resume);
    a.download = DATA.resumeFileName || "Resume.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="pf-root" data-theme={theme} style={DATA.accent ? { "--accent": DATA.accent } : undefined}>
      <style>{CSS}</style>

      <div className="pf-glow" style={{ width: 420, height: 420, background: "#5b7fff", top: -120, left: -140 }} />
      <div className="pf-glow" style={{ width: 380, height: 380, background: "#f2a65a", top: 40, right: -160 }} />

      {/* NAV */}
      <nav className="pf-nav">
        <div className="pf-nav-inner">
          <button onClick={() => scrollTo("home")} className="pf-logo" style={{ background: "none", border: "none", cursor: "pointer" }}>
            <span className="pf-logo-mark">PB</span>Prashant Barik
          </button>
          <div className="pf-nav-links">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={active === item.id ? "active" : ""}
                onClick={() => scrollTo(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="pf-btn pf-btn-ghost pf-btn-sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">{theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}</button>
            <button className="pf-btn pf-btn-primary pf-btn-sm" onClick={downloadResume}>
              <Download size={14} /> Resume
            </button>
            <button className="pf-hamb" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>
      <div className={`pf-mmenu${menuOpen ? " open" : ""}`}>
        {NAV_ITEMS.map((item) => (
          <button key={item.id} onClick={() => scrollTo(item.id)}>{item.label}</button>
        ))}
      </div>

      {/* HERO */}
      <section id="home" className="pf-hero">
        <div className="pf-wrap pf-hero-grid">
          <div>
            <span className="pf-eyebrow"><span className="dot" />{DATA.status} · {DATA.batch} Batch · Open to Work</span>
            <h1>Hi, I'm {DATA.name}</h1>
            <p className="role">{DATA.role}</p>
            <p className="pitch">{DATA.pitch}</p>
            <div className="pf-hero-actions">
              <button className="pf-btn pf-btn-primary" onClick={downloadResume}>
                <Download size={15} /> Download Resume
              </button>
              <button className="pf-btn pf-btn-ghost" onClick={() => scrollTo("contact")}>
                Let's Connect
              </button>
            </div>
            <div className="pf-social">
              <a href={`mailto:${DATA.email}`} aria-label="Email"><Mail size={17} /></a>
              <a href={`tel:${DATA.phone.replace(/\s+/g, "")}`} aria-label="Phone"><Phone size={17} /></a>
              <a href={DATA.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>
              <a href={DATA.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={17} /></a>
            </div>
          </div>
          <div className="pf-photo-col">
            <div>
              <div className="pf-photo-frame">
                <Photo src={DATA.photo} name={DATA.name} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="pf-section alt">
        <div className="pf-wrap">
          <Reveal>
            <div className="pf-shead">
              <div className="pf-seye">Skills</div>
              <h2>What I work with</h2>
            </div>
          </Reveal>
          <Reveal>
            <div className="pf-skills-grid">
              {groupSkills(DATA.skills).map((group) => (
                <div className="pf-skill-card" key={group.cat}>
                  <h3><span className="sw" />{group.cat}</h3>
                  <div className="pf-skill-tags">
                    {group.items.map((item) => (
                      <span className="pf-skill-tag pf-skill-logo" key={item.name}>{item.icon && <img src={iconUrl(item.icon)} alt="" width="16" height="16" onError={iconFallback} />}{item.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="pf-section">
        <div className="pf-wrap">
          <Reveal>
            <div className="pf-shead">
              <div className="pf-seye">Projects</div>
              <h2>Featured build</h2>
            </div>
          </Reveal>
          {DATA.projects.map((p) => (
            <Reveal key={p.title}>
              <div className="pf-project-card">
                <div className={"pf-project-visual" + (p.image ? " has-img" : "")}>
                  {p.image ? (
                    <><img src={asset(p.image)} alt={p.title} /><div className="pf-vchips">{csv(p.tags).slice(0, 3).map((t) => <span key={t}>{t}</span>)}</div></>
                  ) : (
                    <div className="pf-mock">
                      <div className="pf-mock-bar"><i /><i /><i /><span>app/{String(p.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}</span></div>
                      <div className="pf-mock-body">
                        <div className="pf-mock-title">{p.title}</div>
                        <div className="pf-mock-lines"><b /><b /><b /></div>
                        <div className="pf-mock-chips">{csv(p.tags).slice(0, 4).map((t) => <span key={t}>{t}</span>)}</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="pf-project-body">
                  <div className="pf-project-tags" style={p.image ? { display: "none" } : undefined}>
                    {csv(p.tags).map((t) => <span className="pf-project-tag" key={t}>{t}</span>)}
                  </div>
                  <h3>{p.title}</h3>
                  <ul className="pf-project-list">
                    {lines(p.bullets).map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                  <a className="pf-btn pf-btn-ghost pf-btn-sm" href={p.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={14} /> View on GitHub
                  </a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* EDUCATION & CERTIFICATIONS */}
      <section id="education" className="pf-section alt">
        <div className="pf-wrap">
          <Reveal>
            <div className="pf-shead">
              <div className="pf-seye">Education &amp; Certifications</div>
              <h2>Academic background</h2>
            </div>
          </Reveal>
          <Reveal>
            <div className="pf-edu-grid">
              <div className="pf-timeline">
                {DATA.education.map((e, i) => (
                  <div className={`pf-t-item${i > 0 ? " dim" : ""}`} key={e.title}>
                    <div className="pf-t-dot" />
                    <div className="pf-t-meta">{e.meta}</div>
                    <div className="pf-t-title">{e.title}</div>
                    <p className="pf-t-sub">{e.sub}</p>
                    <span className="pf-t-score">{e.score}</span>
                  </div>
                ))}
              </div>
              <div>
                {(DATA.certifications || []).map((c) => (
                  <div className="pf-cert-card" key={c.name}>
                    <div className="pf-cert-icon"><Award size={22} /></div>
                    <div style={{ flex: 1 }}>
                      <p className="pf-cert-name">{c.name}</p>
                      <p className="pf-cert-issuer">{c.issuer}</p>
                    </div>
                    {c.url && (
                      <a className="pf-btn pf-btn-ghost pf-btn-sm" href={asset(c.url)} target="_blank" rel="noopener noreferrer">
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="pf-section">
        <div className="pf-wrap">
          <Reveal>
            <div className="pf-shead">
              <div className="pf-seye">Contact</div>
              <h2>Get in touch</h2>
            </div>
          </Reveal>
          <Reveal>
            <div className="pf-contact-grid">
              <div className="pf-contact-item">
                <div className="pf-contact-icon"><MapPin size={18} /></div>
                <div><div className="lbl">Location</div><span className="val">{DATA.location}</span></div>
              </div>
              <div className="pf-contact-item">
                <div className="pf-contact-icon"><Phone size={18} /></div>
                <div><div className="lbl">Phone</div><a className="val" href={`tel:${DATA.phone.replace(/\s+/g, "")}`}>{DATA.phone}</a></div>
              </div>
              <div className="pf-contact-item">
                <div className="pf-contact-icon"><Mail size={18} /></div>
                <div><div className="lbl">Email</div><a className="val" href={`mailto:${DATA.email}`}>{DATA.email}</a></div>
              </div>
              <div className="pf-contact-item">
                <div className="pf-contact-icon"><Linkedin size={18} /></div>
                <div><div className="lbl">LinkedIn</div><a className="val" href={DATA.linkedin.url} target="_blank" rel="noopener noreferrer">Connect</a></div>
              </div>
              <div className="pf-contact-item">
                <div className="pf-contact-icon"><Github size={18} /></div>
                <div><div className="lbl">GitHub</div><a className="val" href={DATA.github.url} target="_blank" rel="noopener noreferrer">View profile</a></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="pf-footer">
        <div className="pf-wrap pf-footer-inner">
          <p>© {DATA.batch} {DATA.name}</p>
          <p>Built with React</p>
        </div>
      </footer>
    </div>
  );
}

export default function Portfolio() {
  const [DATA, setDATA] = useState(null);
  const [theme, setThemeState] = useState(() => {
    try { return localStorage.getItem("theme") || "dark"; } catch (_) { return "dark"; }
  });
  const setTheme = (t) => {
    setThemeState(t);
    try { localStorage.setItem("theme", t); } catch (_) {}
  };
  useEffect(() => {
    fetch(BASE + "data.json?t=" + Date.now())
      .then((r) => r.json())
      .then(setDATA)
      .catch(() => setDATA({ error: true }));
  }, []);
  if (!DATA) return null;
  if (DATA.error) return <p style={{ padding: 24, color: "#888" }}>Could not load data.json.</p>;
  return <PortfolioView DATA={DATA} theme={theme} setTheme={setTheme} />;
}
