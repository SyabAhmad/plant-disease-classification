import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Camera, Check, CircleHelp, Leaf, Lightbulb, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { usePredict } from "../hooks/usePredict";
import { useSessions } from "../hooks/useSessions";
import { MessageBubble } from "../components/chat/MessageBubble";
import { Composer } from "../components/chat/Composer";
import { predictionSample } from "../mocks/fixtures";

 type ChatMessage = {
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string;
  imagePath?: string;
  prediction?: typeof predictionSample;
  createdAt: string;
};

const suggestions = ["Why are my leaves turning yellow?", "How often should I water basil?", "What do these spots mean?"];

export const ChatPage = () => {
  const location = useLocation();
  const { sendMessage, isSending } = usePredict();
  const { loadMessages } = useSessions();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [demoPending, setDemoPending] = useState(false);
  const photoPicker = useRef<HTMLInputElement>(null);
  const isDemo = import.meta.env.VITE_DEMO_AUTH === "true";

  useEffect(() => {
    const match = location.pathname.match(/\/chat\/(\d+)/);
    if (!match) {
      setMessages([]);
      return;
    }
    void loadMessages(Number(match[1])).then((loadedMessages) => setMessages(loadedMessages));
  }, [location.pathname, loadMessages]);

  const handleSend = async (payload: { text?: string; image?: File }) => {
    if (!payload.text?.trim() && !payload.image) return;
    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: Date.now(), sessionId: 0, role: "user", content: payload.text?.trim() ?? "",
      imagePath: payload.image ? URL.createObjectURL(payload.image) : undefined, createdAt: now,
    };
    setMessages((current) => [...current, userMessage]);

    if (isDemo) {
      setDemoPending(true);
      window.setTimeout(() => {
        const hasPhoto = Boolean(payload.image);
        setMessages((current) => [...current, {
          id: Date.now() + 1, sessionId: 0, role: "assistant",
          content: hasPhoto
            ? "Thanks for sharing a photo. This sample result is for preview only; a real diagnosis needs the connected analysis service."
            : "I can help you look into that. Add a clear photo of the affected leaf for a more useful plant health check.",
          ...(hasPhoto ? { prediction: predictionSample } : {}),
          createdAt: new Date().toISOString(),
        }]);
        setDemoPending(false);
      }, 650);
      return;
    }

    await sendMessage(payload);
  };

  const isBusy = isSending || demoPending;
  const showWelcome = messages.length === 0;

  return (
    <section className="flex h-full min-h-[calc(100vh-76px)] flex-col bg-background">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {showWelcome ? (
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-10 sm:px-8 lg:px-12">
            <div className="mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Your personal plant guide</div>
            <h2 className="max-w-3xl font-display text-[38px] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[58px]">Let’s get to the <span className="text-primary">root of it.</span></h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-muted sm:text-base">Share a photo or tell us what you’ve noticed. We’ll help you understand the signs and find a thoughtful next step.</p>

            <div className="mt-9 grid gap-4 lg:grid-cols-[1.45fr_0.85fr]">
              <div className="surface-card overflow-hidden">
                <input ref={photoPicker} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { const image = event.target.files?.[0]; if (image) void handleSend({ image }); event.target.value = ""; }} />
                <button type="button" onClick={() => photoPicker.current?.click()} className="group flex min-h-[220px] w-full flex-col items-center justify-center border-b border-dashed border-border bg-surface px-5 py-8 text-center transition sm:min-h-[235px]">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 transition group-hover:-translate-y-1"><Camera className="h-6 w-6" /></span>
                  <span className="mt-4 text-sm font-bold text-ink">Drop a leaf photo here</span>
                  <span className="mt-1 text-xs text-ink-muted">or click to browse · JPG, PNG or WEBP up to 10 MB</span>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm transition group-hover:bg-primary-hover"><Upload className="h-3.5 w-3.5" /> Choose a photo</span>
                </button>
                <div className="flex items-start gap-3 px-5 py-4"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p className="text-[11px] leading-5 text-ink-muted">Your photo is only used to help assess the plant. AI suggestions are a starting point, not a substitute for expert advice.</p></div>
              </div>

              <aside className="rounded-2xl border border-border bg-surface-muted/70 p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-primary shadow-sm"><Lightbulb className="h-4 w-4" /></span><h3 className="text-sm font-bold">A helpful photo</h3></div>
                <div className="space-y-4">
                  {[["Get close", "Focus on the affected leaf, not the whole plant."], ["Use soft daylight", "Natural light helps show true color and texture."], ["Keep it steady", "A sharp, in-focus image makes details easier to see."]].map(([title, detail]) => <div key={title} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3 w-3" /></span><p className="text-xs leading-5 text-ink-muted"><strong className="font-bold text-ink">{title}.</strong> {detail}</p></div>)}
                </div>
                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-[10px] font-semibold text-ink-muted"><CircleHelp className="h-3.5 w-3.5" /> Unsure? Start with a question below.</div>
              </aside>
            </div>

            <div className="mt-7"><p className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">A few ideas to get started</p><div className="flex flex-wrap gap-2">{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => void handleSend({ text: suggestion })} className="rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary">{suggestion}</button>)}</div></div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-8 sm:px-8" role="log" aria-live="polite">
            {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
            {isBusy && <div className="flex items-center gap-3 self-start rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 text-xs text-ink-muted shadow-sm"><span className="flex gap-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" /></span>Looking closely at your plant…</div>}
            <span className="flex-1" />
          </div>
        )}
      </div>
      <div className="sticky bottom-0 z-10 border-t border-border/70 bg-background/90 px-4 py-3 backdrop-blur-xl sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-4xl"><Composer onSend={handleSend} disabled={isBusy} pending={isBusy} /><p className="mt-2 text-center text-[10px] text-ink-muted">LeafSense can make mistakes. Please verify important plant-care decisions.</p></div>
      </div>
    </section>
  );
};

export default ChatPage;
