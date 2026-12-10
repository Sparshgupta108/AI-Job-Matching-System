import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BriefcaseBusiness, FileText, LogOut, Search, Sparkles, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import type { RootState } from "../app/store";
import { clearSession } from "../app/authSlice";
import { useLogoutMutation, useMeQuery } from "../app/authApi";
import { useGetJobsQuery, useApplyToJobMutation, useExtractResumeMutation, useMatchResumeMutation, useGetApplicationsQuery } from "../app/jobsApi";

export default function Workspace() {
  const dispatch = useDispatch();
  const session = useSelector((state: RootState) => state.auth);
  const [logout] = useLogoutMutation();
  const { data: profile } = useMeQuery();
  const { data: applications } = useGetApplicationsQuery();
  const [search,setSearch] = useState("");
  const { data, isLoading, isError } = useGetJobsQuery({ q: search || undefined, page: 1 });
  const [apply,applyState] = useApplyToJobMutation();
  const [extract,{isLoading:extracting}] = useExtractResumeMutation();
  const [match,{data:matches,isLoading:matching,error:matchError}] = useMatchResumeMutation();
  const [resumeText,setResumeText] = useState("");
  const [resumeName,setResumeName] = useState("");
  const [resumeError,setResumeError] = useState("");
  async function uploadResume(file?: File) {
    if (!file) return;
    setResumeError(""); setResumeName(file.name); setResumeText("");
    try { const result = await extract(file).unwrap(); setResumeText(result.text); }
    catch { setResumeError("Couldn't read this file. Use a text-based PDF or DOCX under 8 MB."); }
  }
  async function runMatch() {
    if (resumeText) { try { await match({ resumeText }).unwrap(); } catch { setResumeError("Matching is temporarily unavailable. Please try again."); } }
  }
  async function signOut() { try { await logout().unwrap(); } finally { dispatch(clearSession()); } }
  return <div className="workspace-shell">
    <header className="workspace-nav"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17}/></span>talent<span>iq</span></Link><div className="workspace-user"><span>{profile?.name || session.user?.name || "Your workspace"}</span><button className="icon-button" onClick={signOut} aria-label="Sign out"><LogOut size={16}/></button></div></header>
    <main className="workspace-main">
      <div className="eyebrow">YOUR CAREER WORKSPACE</div><h1>Good things happen<br/><em>one step at a time.</em></h1>
      <p className="workspace-lead">Explore available opportunities and keep your next move intentional.</p>
      <section className="workspace-panel resume-panel"><div className="panel-heading"><div><span className="feature-icon"><FileText size={19}/></span><h2>Resume match</h2><p>Upload your resume to compare it with recruiter and integrated-source roles.</p></div></div>
        <label className="resume-upload"><UploadCloud size={18}/><span>{extracting ? "Reading resume…" : resumeName || "Choose PDF or DOCX resume"}</span><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e=>uploadResume(e.target.files?.[0])} disabled={extracting}/></label>
        {resumeError && <p className="field-error">{resumeError}</p>}
        {resumeText && <div className="resume-ready"><span>Resume text extracted ({resumeText.length.toLocaleString()} characters)</span><button className="button button-primary" disabled={matching} onClick={runMatch}>{matching ? "Matching…" : "Find matching jobs"}</button></div>}
        {matches && <div className="match-results"><p>{matches.notice}</p>{matches.results.map((item,i)=><article key={String(item.job._id || i)}><div><b>{item.job.title}</b><small>{item.job.company} · {Math.round(item.score*100)}% baseline fit</small><small>Matched: {item.matched_skills.join(", ") || "No exact skill overlap"}</small><small>To build: {item.missing_skills.join(", ") || "No listed skill gaps"}</small></div></article>)}</div>}
        {matchError && <p className="field-error">Matching service is unavailable.</p>}
      </section>
      <section className="workspace-panel applications-panel"><div className="panel-heading"><div><span className="feature-icon"><FileText size={19}/></span><h2>Application tracker</h2><p>Keep an eye on the opportunities you have applied to.</p></div><span className="result-count">{applications?.results.length??0} applications</span></div>
        {applications?.results.length===0&&<p className="empty-state">Your submitted applications will appear here.</p>}
        {applications?.results.map(item=>{const job=typeof item.jobId==="string"?null:item.jobId;return <article className="application-row" key={item._id}><div><b>{job?.title||"Job application"}</b><small>{job?.company||"Opportunity"} · {job?.location||""}</small></div><span className={`status-pill status-${item.status}`}>{item.status}</span></article>;})}
      </section>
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
