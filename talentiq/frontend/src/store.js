import {configureStore,createSlice} from "@reduxjs/toolkit";
const slice=createSlice({name:"app",initialState:{tab:"Overview",saved:[],messages:[{role:"assistant",content:"Hi! I'm TalentIQ Copilot. Ask me about jobs, resumes, skills, or interviews."}]},reducers:{setTab:(s,a)=>{s.tab=a.payload},toggleSaved:(s,a)=>{s.saved=s.saved.includes(a.payload)?s.saved.filter(x=>x!==a.payload):[...s.saved,a.payload]},addMessage:(s,a)=>{s.messages.push(a.payload)}}});
export const {setTab,toggleSaved,addMessage}=slice.actions;
export const store=configureStore({reducer:{app:slice.reducer}});
