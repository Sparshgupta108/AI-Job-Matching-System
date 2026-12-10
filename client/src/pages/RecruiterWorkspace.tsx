import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, LogOut, Plus, Sparkles } from "lucide-react";
import { useDispatch } from "react-redux";
import { clearSession } from "../app/authSlice";
import { useLogoutMutation } from "../app/authApi";
import { useCreateJobMutation, useGetMyJobsQuery, useGetApplicationsQuery, useUpdateApplicationMutation } from "../app/jobsApi";

export default function RecruiterWorkspace() {
  const dispatch=useDispatch();
  const [logout]=useLogoutMutation();
  const [createJob,{isLoading,error, isSuccess}]=useCreateJobMutation();
  const {data,isLoading:loadingJobs}=useGetMyJobsQuery();
  const {data:applications}=useGetApplicationsQuery();
  const [updateApplication,{isLoading:updatingApplication}]=useUpdateApplicationMutation();
  const [title,setTitle]=useState("");
  const [company,setCompany]=useState("");
  const [location,setLocation]=useState("India");
  const [mode,setMode]=useState<"remote"|"hybrid"|"onsite">("remote");
  const [type,setType]=useState("full-time");
  const [description,setDescription]=useState("");
  const [skills,setSkills]=useState("");
  const [formError,setFormError]=useState("");
  async function submit(e:FormEvent){
    e.preventDefault();setFormError("");
    if(description.trim().length<20){setFormError("Add a job description of at least 20 characters.");return;}
    try{
      await createJob({title,company,location,workMode:mode,employmentType:type,description,skills:skills.split(",").map(s=>s.trim()).filter(Boolean)}).unwrap();
      setTitle("");setCompany("");setDescription("");setSkills("");
    }catch{setFormError("Job could not be published. Check all fields and try again.");}
  }
  async function signOut(){try{await logout().unwrap();}finally{dispatch(clearSession());}}
  return <div className="workspace-shell">
    <header className="workspace-nav"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17}/></span>talent<span>iq</span></Link><div className="workspace-user"><span>Recruiter workspace</span><button className="icon-button" onClick={signOut} aria-label="Sign out"><LogOut size={16}/></button></div></header>
    <main className="workspace-main"><div className="eyebrow">RECRUITER CONSOLE</div><h1>Find the people<br/><em>behind the potential.</em></h1><p className="workspace-lead">Publish clear, skill-first opportunities and manage your active listings.</p>
      <section className="workspace-panel recruiter-form-panel"><div className="panel-heading"><div><span className="feature-icon"><Plus size={19}/></span><h2>Publish a job</h2><p>Share a role with candidates in the TalentIQ discovery feed.</p></div></div>
        <form className="recruiter-form" onSubmit={submit}>
          <label>Job title<input required minLength={2} maxLength={180} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Junior React Developer"/></label>
          <label>Company<input required minLength={2} maxLength={180} value={company} onChange={e=>setCompany(e.target.value)} placeholder="Company name"/></label>
          <div className="form-grid"><label>Location<input value={location} maxLength={120} onChange={e=>setLocation(e.target.value)}/></label><label>Work mode<select value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option></select></label></div>
          <label>Employment type<select value={type} onChange={e=>setType(e.target.value)}><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="internship">Internship</option><option value="contract">Contract</option></select></label>
          <label>Required skills <small>(comma separated)</small><input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="React, JavaScript, REST APIs"/></label>
          <label>Job description<textarea required minLength={20} maxLength={20000} rows={5} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe responsibilities, requirements and what success looks like."/></label>
          {formError&&<p className="field-error">{formError}</p>}{error&&<p className="field-error">Server rejected the job details.</p>}{isSuccess&&<p className="success-note">Job published successfully.</p>}
          <button className="button button-primary" disabled={isLoading}>{isLoading?"Publishing…":"Publish opportunity"} <Plus size={16}/></button>
        </form>
      </section>
      <section className="workspace-panel recruiter-jobs"><div className="panel-heading"><div><span className="feature-icon"><BriefcaseBusiness size={19}/></span><h2>Applicants</h2><p>Review candidates for roles posted by your account.</p></div><span className="result-count">{applications?.results.length??0} applications</span></div>
        {applications?.results.length===0&&<p className="empty-state">Applications to your roles will appear here.</p>}
        {applications?.results.map(item=>{const job=typeof item.jobId==="string"?null:item.jobId;const candidate=typeof item.candidateId==="string"?null:item.candidateId;return <article className="application-row" key={item._id}><div><b>{candidate?.name||"Candidate"}</b><small>{candidate?.email||""} · {job?.title||"Your job"}</small><small>Current status: {item.status}</small></div><select aria-label="Update applicant status" value={item.status} disabled={updatingApplication} onChange={e=>updateApplication({id:item._id,status:e.target.value as "viewed"|"shortlisted"|"interview"|"rejected"|"selected"})}><option value="applied" disabled>Applied</option><option value="viewed">Viewed</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="rejected">Rejected</option><option value="selected">Selected</option></select></article>;})}
      </section>
      <section className="workspace-panel recruiter-jobs"><div className="panel-heading"><div><span className="feature-icon"><BriefcaseBusiness size={19}/></span><h2>Your listings</h2><p>Roles created by your recruiter account.</p></div><span className="result-count">{data?.results.length??0} jobs</span></div>
        {loadingJobs&&<p className="empty-state">Loading your listings…</p>}
        {!loadingJobs&&data?.results.length===0&&<p className="empty-state">No listings yet. Publish your first opportunity above.</p>}
        {data?.results.map(job=><article className="job-card" key={job._id}><div><div className="job-company">{job.location} · {job.workMode}</div><h3>{job.title}</h3><p>{job.company} · {job.employmentType}</p><div className="skill-tags">{job.skills.map(skill=><span key={skill}>{skill}</span>)}</div></div><span className="result-count">{job.isActive?"Active":"Paused"}</span></article>)}
      </section>
    </main>
  </div>;
}
