import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, Check, Copy, Loader2, RotateCcw, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { streamAssist } from "@/hooks/use-ai-stream";
import type { ChatMessage } from "@/lib/assistant-schema";
import { cn } from "@/lib/utils";

const DESC = "Chat with an AI workplace assistant about writing, planning, meetings and more.";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chatbot | AI Workplace Productivity Assistant" },
      { name: "description", content: DESC },
      { property: "og:title", content: "AI Chatbot | AI Workplace Productivity Assistant" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I give constructive feedback to a colleague who misses deadlines?",
  "Write an agenda for a 30-minute project kick-off meeting.",
  "Help me say no to extra work without sounding unhelpful.",
  "What should I cover in my first 90 days as a new team lead?",
];

// The server accepts up to 40 messages per request.
const MAX_HISTORY = 40;

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const send = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setBusy(true);
    const ac = new AbortController();
    controller.current = ac;
    const update = (text: string) =>
      setMessages([...history, { role: "assistant", content: text }]);
    try {
      await streamAssist(
        { tool: "chat", messages: history.slice(-MAX_HISTORY) },
        update,
        ac.signal,
      );
    } catch (e) {
      if (!ac.signal.aborted) {
        toast.error(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        setMessages(history.slice(0, -1));
        setDraft(trimmed);
      } else {
        // Drop an empty reply bubble if the user stopped before any text arrived.
        setMessages((m) => {
          const last = m[m.length - 1];
          return last && last.role === "assistant" && !last.content ? m.slice(0, -1) : m;
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(draft);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(draft);
    }
  };

  const copy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Could not copy.");
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] w-full max-w-3xl flex-col px-4 sm:px-6">
      <div className="flex items-center justify-between gap-3 py-4">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold sm:text-xl">AI Chatbot</h1>
          <p className="truncate text-sm text-muted-foreground">Your workplace assistant</p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => setMessages([])}
            className="shrink-0 transition-colors duration-200 hover:border-highlight/60 hover:bg-accent hover:text-accent-foreground"
          >
            <RotateCcw /> New chat
          </Button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <Sparkles className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">How can I help with your work today?</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Ask a question or start with one of these.
            </p>
            <div className="mt-6 grid w-full gap-2.5 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-xl border border-border bg-card p-3.5 text-left text-sm text-muted-foreground shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-highlight/50 hover:text-foreground hover:shadow-lift"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((m, i) => {
              const isLast = i === messages.length - 1;
              if (m.role === "user") {
                return (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-primary-foreground">
                      {m.content}
                    </div>
                  </div>
                );
              }
              return (
                <div key={i} className="group flex gap-3">
                  <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {m.content ? (
                      <div className="rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-soft">
                        <Markdown>{m.content}</Markdown>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin text-highlight" /> Thinking…
                      </div>
                    )}
                    {m.content && !(busy && isLast) && (
                      <button
                        type="button"
                        onClick={() => void copy(m.content, i)}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-accent-foreground"
                      >
                        {copied === i ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                        {copied === i ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="pb-4">
        <form
          onSubmit={onSubmit}
          className={cn(
            "flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-soft transition-all duration-200",
            "focus-within:border-highlight/60 focus-within:shadow-lift hover:border-highlight/40",
          )}
        >
          <Textarea
            aria-label="Message"
            value={draft}
            rows={1}
            maxLength={8000}
            placeholder="Message your workplace assistant…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
          {busy ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Stop"
              onClick={() => controller.current?.abort()}
            >
              <Square />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              aria-label="Send"
              disabled={!draft.trim()}
              className="transition-all duration-200 hover:bg-highlight hover:text-highlight-foreground"
            >
              <ArrowUp />
            </Button>
          )}
        </form>
        <p className="mt-2 text-center text-[0.7rem] leading-relaxed text-muted-foreground">
          AI responses may be inaccurate. Review before relying on them and avoid sharing
          confidential data.
        </p>
      </div>
    </div>
  );
}
