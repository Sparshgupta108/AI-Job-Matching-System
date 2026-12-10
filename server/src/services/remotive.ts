import { Job } from "../models/Job.js";

interface RemotiveJob {
  id: number;
  title: string;
  company_name: string;
  category?: string;
  job_type?: string;
  candidate_required_location?: string;
  url: string;
  publication_date?: string;
  description?: string;
  tags?: string[];
}
interface RemotiveResponse { jobs?: RemotiveJob[] }

type JobWorkMode = "remote" | "hybrid" | "onsite";
type JobEmploymentType = "full-time" | "part-time" | "internship" | "contract";

function getEmploymentType(jobType?: string): JobEmploymentType {
  if (/contract/i.test(jobType || "")) return "contract";
  if (/intern/i.test(jobType || "")) return "internship";
  return "full-time";
}

export async function syncRemotiveJobs(): Promise<{ fetched: number; upserted: number }> {
  const response = await fetch("https://remotive.com/api/remote-jobs?category=software-dev&limit=100", {
    headers: { "user-agent": "TalentIQJobDiscovery/0.1 (+job-search aggregator)" },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`Remotive feed returned HTTP ${response.status}`);
  const payload = await response.json() as RemotiveResponse;
  const jobs = (payload.jobs || []).filter(job => Number.isFinite(job.id) && job.title && job.company_name && job.url);
  if (!jobs.length) return { fetched: 0, upserted: 0 };

  const operations = jobs.map(job => ({
    updateOne: {
      filter: { source: "remotive", sourceId: String(job.id) },
      update: { $set: {
        title: job.title.slice(0, 180),
        company: job.company_name.slice(0, 180),
        location: (job.candidate_required_location || "Remote").slice(0, 120),
        workMode: "remote" as JobWorkMode,
        employmentType: getEmploymentType(job.job_type),
        description: (job.description || job.category || job.title).replace(/<[^>]*>/g, " ").slice(0, 20000),
        skills: (job.tags || []).map(tag => tag.slice(0, 60)).slice(0, 40),
        applyUrl: job.url,
        source: "remotive",
        sourceId: String(job.id),
        isActive: true,
        expiresAt: job.publication_date
          ? new Date(new Date(job.publication_date).getTime() + 45 * 86400000)
          : null
      } },
      upsert: true
    }
  }));
  const result = await Job.bulkWrite(operations, { ordered: false });
  return { fetched: jobs.length, upserted: result.upsertedCount + result.modifiedCount };
}
