import { api } from "./api";

export interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  workMode: "remote" | "hybrid" | "onsite";
  employmentType: "full-time" | "part-time" | "internship" | "contract";
  description: string;
  skills: string[];
  source: string;
  isActive: boolean;
  createdAt: string;
}

interface ApplicationRecord {
  _id: string;
  status: string;
  createdAt: string;
  jobId: { _id: string; title: string; company: string; location: string } | string;
  candidateId?: { _id: string; name: string; email: string } | string;
}

interface ResumeExtraction {
  text: string;
  characters: number;
  parser: string;
}

interface MatchResponse {
  results: Array<{
    job: Job;
    score: number;
    components: Record<string, number>;
    matched_skills: string[];
    missing_skills: string[];
    method: string;
  }>;
  notice: string;
}

interface JobsResponse {
  results: Job[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export const jobsApi = api.injectEndpoints({
  endpoints: builder => ({
    getMyJobs: builder.query<{ results: Job[] }, void>({
      query: () => "/jobs/mine",
      providesTags: ["Jobs"]
    }),
    getApplications: builder.query<{ results: ApplicationRecord[] }, void>({
      query: () => "/applications",
      providesTags: ["Applications"]
    }),
    updateApplication: builder.mutation<
      { id: string; status: string },
      { id: string; status: "viewed" | "shortlisted" | "interview" | "rejected" | "selected" }
    >({
      query: ({ id, ...body }) => ({ url: `/applications/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Applications"]
    }),
    createJob: builder.mutation<{ id: string; message: string }, Partial<Job>>({
      query: body => ({ url: "/jobs", method: "POST", body }),
      invalidatesTags: ["Jobs"]
    }),
    getJobs: builder.query<JobsResponse, { page?: number; q?: string; location?: string; workMode?: string }>({
      query: params => ({ url: "/jobs", params }),
      providesTags: ["Jobs"]
    }),
    applyToJob: builder.mutation<{ id: string; status: string }, { jobId: string; notes?: string }>({
      query: body => ({ url: "/applications", method: "POST", body }),
      invalidatesTags: ["Applications"]
    }),
    extractResume: builder.mutation<ResumeExtraction, File>({
      query: file => {
        const body = new FormData();
        body.append("file", file);
        return { url: "/ai/resume/extract", method: "POST", body };
      }
    }),
    matchResume: builder.mutation<MatchResponse, { resumeText: string }>({
      query: body => ({ url: "/ai/match", method: "POST", body })
    })
  })
});

export const {
  useGetJobsQuery,
  useApplyToJobMutation,
  useExtractResumeMutation,
  useMatchResumeMutation,
  useGetMyJobsQuery,
  useCreateJobMutation,
  useGetApplicationsQuery,
  useUpdateApplicationMutation
} = jobsApi;
