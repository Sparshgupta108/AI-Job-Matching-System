import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "./app/store";
import { setSession, clearSession } from "./app/authSlice";
import { useRefreshMutation } from "./app/authApi";
import AuthPage from "./pages/AuthPage";
import Workspace from "./pages/Workspace";
import RecruiterWorkspace from "./pages/RecruiterWorkspace";
import { ArrowRight, BriefcaseBusiness, Check, ChevronRight, Compass, FileText, Moon, Sparkles, Sun, Target, TrendingUp } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";

function Landing() {
  const [theme, setTheme] = useState<"dark" | "light">(() => (localStorage.getItem("talentiq_theme") as "dark" | "light") || "dark");
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); localStorage.setItem("talentiq_theme", next); document.documentElement.dataset.theme = next;
  }
  document.documentElement.dataset.theme = theme;
  return <div className="shell">
    <header className="topbar"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={18}/></span>talent<span>iq</span></Link><nav><a href="#platform">Platform</a><a href="#workflow">How it works</a><a href="#trust">Our approach</a></nav><div className="actions"><button className="icon-button" onClick={toggleTheme} aria-label="Toggle colour theme">{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button><Link className="button button-quiet" to="/login">Sign in</Link><Link className="button button-primary" to="/register">Get started</Link></div></header>
    <main><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Make your next<br/><em>move</em> matter.</h1><p className="lead">A calmer, smarter career workspace. Understand your strengths, find relevant opportunities and build momentum — one thoughtful step at a time.</p><div className="hero-actions"><a className="button button-primary" href="#platform">Explore TalentIQ <ArrowRight size={17}/></a><a className="text-link" href="#workflow">See how it works <ChevronRight size={16}/></a></div><div className="trust-line"><span><Check size={14}/> Skill-first discovery</span><span><Check size={14}/> Transparent insights</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="focus-card"><div className="focus-top"><span className="mini-icon"><Target size={17}/></span><span className="live-dot">YOUR CAREER SNAPSHOT</span></div><div className="focus-title">Clarity creates<br/>momentum.</div><div className="focus-row"><span>Resume readiness</span><b>Build your baseline</b></div><div className="focus-row"><span>Opportunity fit</span><b>Explore your matches</b></div><div className="focus-row"><span>Next step</span><b>Choose one action</b></div><div className="focus-foot"><Sparkles size={15}/> Small steps. Real progress.</div></div><div className="float-chip chip-a"><Compass size={15}/> Find your direction</div><div className="float-chip chip-b"><TrendingUp size={15}/> Keep moving forward</div></div></section>
    <section id="platform" className="platform-section"><div className="section-heading"><div><div className="eyebrow">ONE CONNECTED WORKSPACE</div><h2>Your career, <em>in focus.</em></h2></div><p>Bring the important parts of your job search together, without the noise.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon"><BriefcaseBusiness/></span><small>01 / DISCOVER</small><h3>Opportunities<br/>with context.</h3><p>Explore roles with skill-based explanations, not just a list of titles.</p><span className="feature-link">Job discovery <ArrowRight size={15}/></span></article><article className="feature-card"><span className="feature-icon"><FileText/></span><small>02 / PREPARE</small><h3>Show your work<br/>at its best.</h3><p>Review your resume, find gaps and make every claim count.</p><span className="feature-link">Resume studio <ArrowRight size={15}/></span></article><article className="feature-card"><span className="feature-icon"><Sparkles/></span><small>03 / IMPROVE</small><h3>Learn with<br/>a clear plan.</h3><p>Turn your target role into a practical roadmap and interview practice.</p><span className="feature-link">Career copilot <ArrowRight size={15}/></span></article></div></section>
    <section id="workflow" className="workflow"><div className="eyebrow">A MORE INTENTIONAL JOB SEARCH</div><h2>Less guesswork.<br/><em>More direction.</em></h2><div className="steps"><div><b>01</b><h3>Know your starting point</h3><p>Bring your skills, experience and goals into one place.</p></div><div><b>02</b><h3>See what fits</h3><p>Understand why an opportunity matches — and what you can strengthen.</p></div><div><b>03</b><h3>Take the next step</h3><p>Prepare, apply and track progress with a repeatable routine.</p></div></div></section>
    <section id="trust" className="trust-section"><div><div className="eyebrow">BUILT ON TRANSPARENCY</div><h2>Useful guidance.<br/><em>Honest signals.</em></h2></div><div className="trust-copy"><p>TalentIQ distinguishes sample opportunities from recruiter-submitted listings. Resume feedback is an estimate, not an official ATS score. AI suggestions are starting points — your real experience always comes first.</p><div className="trust-points"><span><Check size={15}/> No invented job claims</span><span><Check size={15}/> Explainable skill matches</span><span><Check size={15}/> You stay in control</span></div></div></section></main>
    <footer><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={16}/></span>talent<span>iq</span></Link><small>Designed to help good work get noticed.</small><small>© {new Date().getFullYear()} TalentIQ</small></footer>
  </div>;
}
function AuthBootstrap() {
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const [refresh] = useRefreshMutation();
  const [ready,setReady] = useState(false);
  useEffect(() => {
    let active = true;
    if (token) { setReady(true); return () => { active = false; }; }
    refresh().unwrap().then(result => {
      if (active) dispatch(setSession({ accessToken: result.accessToken }));
    }).catch(() => {
      if (active) dispatch(clearSession());
    }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  return ready ? <Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/login" element={<AuthPage mode="login"/>}/>
    <Route path="/register" element={<AuthPage mode="register"/>}/>
    <Route path="/workspace" element={token ? <Workspace/> : <AuthPage mode="login"/>}/>
    <Route path="/recruiter" element={token ? <RecruiterWorkspace/> : <AuthPage mode="login"/>}/>
    <Route path="*" element={<main className="not-found"><h1>Page not found</h1><Link to="/">Back to TalentIQ <ArrowRight size={16}/></Link></main>}/>
  </Routes> : <div className="boot-screen"><Sparkles size={24}/> Preparing your workspace…</div>;
}
export default function App() { return <AuthBootstrap/>; }
