import React, { useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";

type ComposerProps = {
  onSend: (payload: { text?: string; image?: File }) => void;
  disabled?: boolean;
  pending?: boolean;
};

export const Composer = ({ onSend, disabled, pending }: ComposerProps) => {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const handleSend = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if ((!text.trim() && !file) || disabled || pending) return;
    onSend({ text: text.trim() || undefined, image: file });
    setText("");
    setFile(undefined);
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("That photo is over 10 MB. Try a smaller image.");
      return;
    }
    setFile(selected);
    setError("");
  };

  return (
    <form onSubmit={handleSend} className="rounded-2xl border border-border bg-surface p-2.5 shadow-[0_12px_35px_rgba(27,54,38,0.08)] sm:p-3">
      {file && <div className="mb-2 flex items-center justify-between rounded-xl bg-primary/5 px-3 py-2"><span className="flex min-w-0 items-center gap-2 text-xs font-medium text-primary"><ImagePlus className="h-4 w-4 shrink-0" /><span className="truncate">{file.name}</span></span><button type="button" onClick={() => { setFile(undefined); if (fileInput.current) fileInput.current.value = ""; }} className="rounded-md p-1.5 text-ink-muted hover:bg-surface hover:text-danger" aria-label="Remove attached photo"><X className="h-4 w-4" /></button></div>}
      <div className="flex items-end gap-2">
        <button type="button" onClick={() => fileInput.current?.click()} disabled={disabled || pending} aria-label="Attach plant photo" title="Attach a photo" className="mb-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink-muted transition hover:bg-primary/10 hover:text-primary disabled:opacity-50"><ImagePlus className="h-[19px] w-[19px]" /></button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileChange} />
        <textarea value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={1} placeholder="Ask about a symptom or attach a leaf photo…" aria-label="Message LeafSense" disabled={disabled || pending} className="max-h-32 min-h-10 flex-1 resize-y border-0 bg-transparent px-2 py-2.5 text-sm leading-5 text-ink outline-none placeholder:text-ink-muted/70 focus:ring-0 disabled:opacity-60" />
        <button type="submit" disabled={disabled || pending || (!text.trim() && !file)} className="mb-0.5 inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"><span className="hidden sm:inline">{pending ? "Working…" : "Send"}</span><Send className="h-4 w-4" /></button>
      </div>
      {error && <p role="alert" className="px-3 pb-1 pt-2 text-xs font-medium text-danger">{error}</p>}
    </form>
  );
};
