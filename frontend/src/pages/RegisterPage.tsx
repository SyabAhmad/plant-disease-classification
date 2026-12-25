import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Leaf } from "lucide-react";

type RegisterPageProps = { onRegister: (name: string, email: string, password: string) => Promise<unknown> };

export const RegisterPage = ({ onRegister }: RegisterPageProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Those passwords don't match yet.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onRegister(name, email, password);
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : "We couldn't create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(420px,0.92fr)_1.08fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#193f31] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div className="absolute inset-0 soft-grid opacity-20" /><div className="absolute -right-36 top-28 h-[520px] w-[520px] rounded-full border border-white/10" /><div className="absolute -bottom-36 -left-20 h-[440px] w-[440px] rounded-full bg-[#8fb87b]/10 blur-2xl" />
        <Link to="/login" className="relative z-10 inline-flex w-fit items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-[15px] bg-white/10 ring-1 ring-white/15"><Leaf className="h-6 w-6" /></span><span><span className="block font-display text-[22px] font-semibold leading-none">LeafSense</span><span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">Plant health studio</span></span></Link>
        <div className="relative z-10 my-auto max-w-xl py-16"><p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#c1dda2]">A fresh start for your garden</p><h1 className="font-display text-5xl font-medium leading-[1.08] tracking-tight xl:text-[60px]">Make room for <span className="text-[#c1dda2]">healthier growth.</span></h1><p className="mt-6 max-w-md text-[15px] leading-7 text-white/65">Build a simple picture of your garden's health, one thoughtful check-in at a time.</p><div className="mt-10 space-y-4">{["Keep your plant-care history together", "Get clear, practical next steps", "Learn as your garden grows"].map((item) => <div key={item} className="flex items-center gap-3 text-sm text-white/80"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-[#c1dda2]"><Check className="h-4 w-4" /></span>{item}</div>)}</div></div>
        <p className="relative z-10 text-[10px] text-white/40">A little more understanding. A lot more growing.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center gap-2 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white"><Leaf className="h-5 w-5" /></span><span className="font-display text-lg font-semibold">LeafSense</span></div>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-9">
          <p className="eyebrow">CREATE YOUR ACCOUNT</p><h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Let's grow together.</h2><p className="mt-3 text-sm leading-6 text-ink-muted">Create your workspace and start caring with confidence.</p>
          <form onSubmit={handleRegister} className="mt-8 space-y-4">
            {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{error}</div>}
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Your name</span><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required className="field-control" placeholder="Alex Green" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Email address</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required className="field-control" placeholder="you@example.com" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Password</span><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="new-password" minLength={8} required className="field-control" placeholder="At least 8 characters" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold text-ink">Confirm password</span><input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" autoComplete="new-password" minLength={8} required className="field-control" placeholder="Enter it once more" /></label>
            <button type="submit" disabled={isSubmitting} className="group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70">{isSubmitting ? "Creating your account…" : "Create my account"}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></button>
          </form>
          <p className="mt-7 text-center text-sm text-ink-muted">Already have a workspace? <Link to="/login" className="font-bold text-primary hover:underline">Sign in</Link></p>
        </div>
        <p className="text-center text-[10px] text-ink-muted/75">AI guidance is informational and may not replace expert advice.</p>
      </section>
    </main>
  );
};

export default RegisterPage;
