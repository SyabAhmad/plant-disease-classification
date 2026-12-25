import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Eye, EyeOff, Leaf, ShieldCheck, Sparkles } from "lucide-react";

type LoginPageProps = { onLogin: (email: string, password: string) => Promise<unknown> };

export const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await onLogin(email, password);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "We couldn't sign you in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(420px,0.92fr)_1.08fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#193f31] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div className="absolute inset-0 soft-grid opacity-20" />
        <div className="absolute -right-36 top-28 h-[520px] w-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-20 top-44 h-[360px] w-[360px] rounded-full border border-white/10" />
        <div className="absolute -bottom-36 -left-20 h-[440px] w-[440px] rounded-full bg-[#8fb87b]/10 blur-2xl" />
        <Link to="/login" className="relative z-10 inline-flex w-fit items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[15px] bg-white/10 ring-1 ring-white/15"><Leaf className="h-6 w-6" /></span>
          <span><span className="block font-display text-[22px] font-semibold leading-none">LeafSense</span><span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">Plant health studio</span></span>
        </Link>

        <div className="relative z-10 my-auto max-w-xl py-16">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-[#d3e6c6]"><Sparkles className="h-3.5 w-3.5" /> A clearer view of plant health</span>
          <h1 className="font-display text-5xl font-medium leading-[1.08] tracking-tight xl:text-[60px]">A little care goes a <span className="text-[#c1dda2]">long way.</span></h1>
          <p className="mt-6 max-w-md text-[15px] leading-7 text-white/65">Understand what your plant is telling you. Get thoughtful, practical guidance from a single leaf photo.</p>

          <div className="mt-11 rounded-[24px] border border-white/12 bg-white/[0.07] p-5 backdrop-blur-md">
            <div className="mb-5 flex items-center justify-between"><span className="text-xs font-semibold text-white/85">Your plant-care companion</span><span className="rounded-full bg-[#bdd79d]/15 px-2.5 py-1 text-[10px] font-semibold text-[#c6dfa7]">Made for growers</span></div>
            <div className="space-y-4">
              {[
                ["01", "Spot the signs", "Photo-led plant health checks"],
                ["02", "Understand the why", "Clear explanations, not just labels"],
                ["03", "Know what to do", "Practical next steps for your garden"],
              ].map(([number, title, detail]) => <div key={number} className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-[10px] font-bold text-[#c5dda9]">{number}</span><span><span className="block text-xs font-semibold">{title}</span><span className="mt-0.5 block text-[11px] text-white/50">{detail}</span></span><Check className="ml-auto h-4 w-4 text-[#b8d998]" /></div>)}
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between text-[10px] text-white/40"><span>Grow with confidence</span><span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Your garden, your data</span></div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center gap-2 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white"><Leaf className="h-5 w-5" /></span><span className="font-display text-lg font-semibold">LeafSense</span></div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <p className="eyebrow">WELCOME BACK</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Good to see you.</h2>
          <p className="mt-3 text-sm leading-6 text-ink-muted">Sign in to pick up where you left off and keep your plants thriving.</p>

          <form onSubmit={handleLogin} className="mt-9 space-y-5">
            {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{error}</div>}
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Email address</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required className="field-control" placeholder="you@example.com" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Password</span><span className="relative block"><input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} autoComplete="current-password" required className="field-control pr-12" placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-muted transition hover:bg-surface-muted hover:text-ink" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>
            <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-ink-muted"><input type="checkbox" className="h-4 w-4 rounded border-border accent-primary" /> Keep me signed in</label><button type="button" className="font-semibold text-primary hover:underline">Forgot password?</button></div>
            <button type="submit" disabled={isSubmitting} className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70">{isSubmitting ? "Signing you in…" : "Sign in to LeafSense"}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></button>
          </form>

          {import.meta.env.VITE_DEMO_AUTH === "true" && <div className="mt-5 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs leading-5 text-ink-muted"><span className="font-bold text-primary">Demo workspace</span><br />Use the demo account configured in your local environment file.</div>}
          <p className="mt-7 text-center text-sm text-ink-muted">New to LeafSense? <Link to="/register" className="font-bold text-primary hover:underline">Create an account</Link></p>
        </div>
        <p className="text-center text-[10px] text-ink-muted/75">By continuing, you agree to use AI guidance as an informational tool.</p>
      </section>
    </main>
  );
};

export default LoginPage;
