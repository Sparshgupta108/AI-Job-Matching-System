import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BriefcaseBusiness, LogOut, Search, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { RootState } from "../app/store";
import { clearSession } from "../app/authSlice";
import { useLogoutMutation, useMeQuery } from "../app/authApi";
import { useGetJobsQuery, useApplyToJobMutation } from "../app/jobsApi";

export default function Workspace() {
  const dispatch = useDispatch();
  const session = useSelector((state: RootState) => state.auth);
  const [logout] = useLogoutMutation();
  const { data: profile } = useMeQuery();
  const [search,setSearch] = useState("");
  const { data, isLoading, isError } = useGetJobsQuery({ q: search || undefined, page: 1 });
  const [apply,applyState] = useApplyToJobMutation();
  async function signOut() { try { await logout().unwrap(); } finally { dispatch(clearSession()); } }
  return <div className="workspace-shell">
    <header className="workspace-nav"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17}/></span>talent<span>iq</span></Link><div className="workspace-user"><span>{profile?.name || session.user?.name || "Your workspace"}</span><button className="icon-button" onClick={signOut} aria-label="Sign out"><LogOut size={16}/></button></div></header>
    <main className="workspace-main">
      <div className="eyebrow">YOUR CAREER WORKSPACE</div><h1>Good things happen<br/><em>one step at a time.</em></h1>
      <p className="workspace-lead">Explore available opportunities and keep your next move intentional.</p>
      <section className="workspace-panel"><div className="panel-heading"><div><span className="feature-icon"><BriefcaseBusiness size={19}/></span><h2>Explore opportunities</h2><p>Listings currently available from the TalentIQ job database.</p></div><span className="result-count">{data?.pagination.total ?? 0} roles</span></div>
        <div className="job-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title, skills or company"/></div>
        {isLoading && <p className="empty-state">Loading opportunities…</p>}
        {isError && <p className="empty-state">Couldn't load jobs. Check that the API is running and try again.</p>}
        {!isLoading && !isError && data?.results.length === 0 && <p className="empty-state">No matching jobs yet. Try a broader search.</p>}
        <div className="job-list">{data?.results.map(job=><article className="job-card" key={job._id}><div><div className="job-company">{job.company} · {job.source === "demo" ? "Sample listing" : job.source}</div><h3>{job.title}</h3><p>{job.location} · {job.workMode} · {job.employmentType}</p><div className="skill-tags">{job.skills.slice(0,6).map(skill=><span key={skill}>{skill}</span>)}</div></div><button className="button button-quiet" disabled={applyState.isLoading || job.source === "demo"} onClick={()=>apply({jobId:job._id})}>{job.source === "demo" ? "Sample only" : "Apply"}</button></article>)}</div>
        {applyState.isSuccess && <p className="success-note">Application saved to your tracker.</p>}
        {applyState.isError && <p className="field-error">Could not submit application. You may have already applied.</p>}
      </section>
      <p className="workspace-footnote">Sample listings are clearly labelled and cannot be applied to. Recruiter listings are submitted by their owners.</p>
    </main>
  </div>;
}
