import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
export interface SessionUser { id: string; name: string; email: string; role: "candidate" | "recruiter" | "admin" }
interface AuthState { accessToken: string | null; user: SessionUser | null }
const initialState: AuthState = { accessToken: null, user: null };
const authSlice = createSlice({
  name: "auth", initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ accessToken: string; user?: SessionUser }>) {
      state.accessToken = action.payload.accessToken;
      if (action.payload.user) state.user = action.payload.user;
    },
    setUser(state, action: PayloadAction<SessionUser>) { state.user = action.payload; },
    clearSession(state) { state.accessToken = null; state.user = null; }
  }
});
export const { setSession, setUser, clearSession } = authSlice.actions;
export default authSlice.reducer;
