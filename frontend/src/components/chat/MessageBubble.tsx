import React from "react";
import { Leaf, ShieldCheck } from "lucide-react";
import type { Message, Prediction } from "../../types/api";

type MessageBubbleProps = { message: Message & { prediction?: Prediction } };

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isUser = message.role === "user";
  const prediction = message.prediction;
  const confidence = prediction ? Math.round(prediction.confidence * (prediction.confidence <= 1 ? 100 : 1)) : 0;

  return (
    <article className={`flex w-full gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-white"><Leaf className="h-4 w-4" /></span>}
      <div className={`max-w-[min(90%,680px)] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{isUser ? "You" : "LeafSense"}</p>
        <div className={`overflow-hidden rounded-2xl px-4 py-3.5 text-sm leading-6 shadow-sm ${isUser ? "rounded-br-md bg-primary text-white" : "rounded-bl-md border border-border bg-surface text-ink"}`}>
          {message.imagePath && <img src={message.imagePath} alt="Uploaded plant leaf" className="mb-3 max-h-72 w-full rounded-xl object-cover" />}
          {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
          {prediction && <DiagnosisSummary prediction={prediction} confidence={confidence} />}
        </div>
        <time className="mt-1.5 px-1 text-[10px] text-ink-muted" dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time>
      </div>
    </article>
  );
};

const DiagnosisSummary = ({ prediction, confidence }: { prediction: Prediction; confidence: number }) => {
  const disease = prediction.disease;
  return (
    <div className="mt-4 min-w-[min(100%,380px)] overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Leaf className="h-4 w-4" /></span><span><span className="block text-[10px] font-bold uppercase tracking-wider text-ink-muted">Sample finding</span><span className="block text-sm font-bold text-ink">{disease?.name ?? "Plant health check"}</span></span></div>
        <span className="rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">{confidence}% confidence</span>
      </div>
      <div className="p-4">
        <div className="mb-3 flex items-center justify-between text-[11px]"><span className="font-semibold text-ink">Confidence</span><span className="font-bold text-primary">{confidence}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${confidence}%` }} /></div>
        {disease?.symptoms && <p className="mt-4 text-xs leading-5 text-ink-muted">{disease.symptoms}</p>}
        {disease?.treatment && <div className="mt-3 rounded-lg bg-primary/5 p-3"><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-primary">A next step</p><p className="text-xs leading-5 text-ink">{disease.treatment}</p></div>}
        <p className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-muted"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> Demonstration result. Always verify with an expert.</p>
      </div>
    </div>
  );
};
