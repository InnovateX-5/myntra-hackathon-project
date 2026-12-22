import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { chatPrompts } from "@/lib/stylist-chat";

export interface ChatMessage { from: "you" | "stylist"; text: string }

export function StylistChat({ messages, busy, onAsk }: { messages: ChatMessage[]; busy: boolean; onAsk: (text: string) => void }) {
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = log.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy]);
  const send = (value: string) => { if (value.trim() && !busy) { onAsk(value.trim()); setText(""); } };

  return (
    <section aria-label="Chat with your stylist" className="flex max-h-[640px] flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card">
      <header className="flex items-center gap-3 bg-primary px-5 py-4 text-primary-foreground">
        <Sparkles className="h-5 w-5" />
        <div><h2 className="font-serif text-xl">Your stylist</h2><p className="text-xs opacity-75">Remembers your choices for this session</p></div>
      </header>
      <div ref={log} className="min-h-44 flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
        {messages.length === 0 && <p className="text-muted-foreground">Ask me to change a piece, set a budget or restyle the whole look.</p>}
        {messages.map((message, index) => (
          <p key={index} className={`w-fit max-w-[90%] rounded-2xl px-4 py-2 ${message.from === "you" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>{message.text}</p>
        ))}
        {busy && <p className="w-fit animate-pulse rounded-2xl bg-secondary px-4 py-2 text-muted-foreground">Styling…</p>}
      </div>
      <div className="border-t border-border p-3">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <Input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="e.g. party look under ₹5,000" aria-label="Ask the stylist" className="rounded-full" />
          <Button type="submit" size="icon" className="shrink-0 rounded-full" aria-label="Send" disabled={busy}><Send className="h-4 w-4" /></Button>
        </form>
        <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
          {chatPrompts.map((prompt) => <button key={prompt} type="button" disabled={busy} onClick={() => send(prompt)} className="rounded-full border border-border px-2.5 py-1 text-[11px] hover:border-primary">{prompt}</button>)}
        </div>
      </div>
    </section>
  );
}
