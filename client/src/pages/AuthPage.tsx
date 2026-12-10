import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useDispatch } from "react-redux";
import { setSession } from "../app/authSlice";
import { useLoginMutation, useRegisterMutation } from "../app/authApi";

const schema = z.object({
  name: z.string().trim().min(2,"Enter your name").max(120).optional(),
  email: z.string().trim().email("Enter a valid email").max(254),
  password: z.string().min(8,"Use at least 8 characters").max(128),
  role: z.enum(["candidate","recruiter"]).default("candidate")
});
type Values = z.infer<typeof schema>;
export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login,{isLoading:loginLoading}] = useLoginMutation();
  const [register,{isLoading:registerLoading}] = useRegisterMutation();
  const [serverError,setServerError] = useState("");
  const { register: field, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { role: "candidate" }
  });
  const loading = loginLoading || registerLoading;
  async function submit(values: Values) {
    setServerError("");
    try {
      const result = mode === "login"
        ? await login({ email: values.email, password: values.password }).unwrap()
        : await register({ name: values.name || "", email: values.email, password: values.password, role: values.role }).unwrap();
      dispatch(setSession({ accessToken: result.accessToken, user: result.user }));
      navigate(result.user?.role === "recruiter" ? "/recruiter" : "/workspace");
    } catch (error) {
      const data = error as { data?: { error?: string } };
      setServerError(data.data?.error || "We couldn't complete that request. Please try again.");
    }
  }
  return <main className="auth-shell">
    <Link className="auth-back" to="/"><ArrowLeft size={16}/> Back to TalentIQ</Link>
    <section className="auth-card">
      <div className="auth-brand"><span className="brand-mark"><Sparkles size={18}/></span><span>talent<span>iq</span></span></div>
      <div className="eyebrow">{mode === "login" ? "WELCOME BACK" : "START YOUR NEXT CHAPTER"}</div>
      <h1>{mode === "login" ? "Good to see you." : "Make room for what’s next."}</h1>
      <p>{mode === "login" ? "Sign in to pick up where you left off." : "Create your workspace and bring your career plans together."}</p>
      <form onSubmit={handleSubmit(submit)} noValidate>
        {mode === "register" && <label>Your name<input autoComplete="name" placeholder="Full name" {...field("name")}/>{errors.name && <small className="field-error">{errors.name.message}</small>}</label>}
        <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" {...field("email")}/>{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
        <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" {...field("password")}/>{errors.password && <small className="field-error">{errors.password.message}</small>}</label>
        {mode === "register" && <label>I'm joining as<select {...field("role")}><option value="candidate">Candidate</option><option value="recruiter">Recruiter</option></select></label>}
        {serverError && <div role="alert" className="form-error">{serverError}</div>}
        <button className="button button-primary auth-submit" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></button>
      </form>
      <div className="auth-switch">{mode === "login" ? "New to TalentIQ?" : "Already have an account?"} <Link to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></div>
      <small className="auth-note">Your password is securely hashed by the server. Your session refresh token is held in an httpOnly cookie.</small>
    </section>
  </main>;
}
