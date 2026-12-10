import { api } from "./api";
import type { SessionUser } from "./authSlice";
interface SessionResponse { accessToken: string; tokenType: string; expiresIn: string; user?: SessionUser }
interface Credentials { email: string; password: string }
interface RegisterInput extends Credentials { name: string; role: "candidate" | "recruiter" }
export const authApi = api.injectEndpoints({
  endpoints: builder => ({
    login: builder.mutation<SessionResponse, Credentials>({ query: body => ({ url: "/auth/login", method: "POST", body }) }),
    register: builder.mutation<SessionResponse, RegisterInput>({ query: body => ({ url: "/auth/register", method: "POST", body }) }),
    refresh: builder.mutation<Omit<SessionResponse,"user">, void>({ query: () => ({ url: "/auth/refresh", method: "POST" }) }),
    logout: builder.mutation<void, void>({ query: () => ({ url: "/auth/logout", method: "POST" }) }),
    me: builder.query<SessionUser & { skills: string[] }, void>({ query: () => "/profile/me", providesTags: ["Profile"] })
  })
});
export const { useLoginMutation, useRegisterMutation, useRefreshMutation, useLogoutMutation, useMeQuery } = authApi;
