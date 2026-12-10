import { api } from "./api";
export interface Job { _id: string; title: string; company: string; location: string; workMode: "remote" | "hybrid" | "onsite"; employmentType: string; description: string; skills: string[]; source: string; createdAt: string }
interface ResumeExtraction { text: string; characters: number; parser: string }
interface MatchResponse { results: Array<{ job: Job; score: number; components: Record<string,number>; matched_skills: string[]; missing_skills: string[]; method: string }>; notice: string }
interface JobsResponse { results: Job[]; pagination: { page: number; limit: number; total: number; pages: number } }
export const jobsApi = api.injectEndpoints({
  endpoints: builder => ({
    getMyJobs: builder.query<{ results: Job[] }, void>({ query: () => "/jobs/mine", providesTags: ["Jobs"] }),
    createJob: builder.mutation<{ id: string; message: string }, Partial<Job>>({ query: body => ({ url: "/jobs", method: "POST", body }), invalidatesTags: ["Jobs"] }),
    getJobs: builder.query<JobsResponse, { page?: number; q?: string; location?: string; workMode?: string }>({
      query: params => ({ url: "/jobs", params }), providesTags: ["Jobs"]
    }),
    applyToJob: builder.mutation<{ id: string; status: string }, { jobId: string; notes?: string }>({
      query: body => ({ url: "/applications", method: "POST", body }), invalidatesTags: ["Applications"]
    })
  })
});
export const { useGetJobsQuery, useApplyToJobMutation, useExtractResumeMutation, useMatchResumeMutation, useGetMyJobsQuery, useCreateJobMutation } = jobsApi;
