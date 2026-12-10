import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1",
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("talentiq_access_token");
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Profile", "Jobs", "Applications"],
  endpoints: () => ({}),
});
