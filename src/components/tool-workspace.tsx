import { useState, type FormEvent } from "react";
import { Check, Copy, Eye, Loader2, PencilLine, Sparkles, Square, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { AiDisclaimer } from "@/components/ai-disclaimer";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAiStream } from "@/hooks/use-ai-stream";
import type { ToolId } from "@/lib/assistant-schema";
import type { NavItem } from "@/lib/tools";
import { cn } from "@/lib/utils";

export type ToolField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "choice";
  placeholder?: string;
  options?: string[];
  required?: boolean;
  rows?: number;
  hint?: string;
};

type Props = {
  tool: Exclude<ToolId, "chat">;
  item: NavItem;
  fields: ToolField[];
  initial: Record<string, string>;
  example: Record<string, string>;
  submitLabel: string;
  emptyHint: string;
};

export function ToolWorkspace({
  tool,
  item,
  fields,
  initial,
  example,
  submitLabel,
  emptyHint,
}: Props) {
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [mode, setMode] = useState<"preview" | "edit">("preview");
  const [copied, setCopied] = useState(false);
  const { text, setText, status, error, run, stop } = useAiStream();
  const busy = status === "loading" || status === "streaming";
  const Icon = item.icon;

  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !(values[f.name] ?? "").trim());
    if (missing) {
      toast.error(`Please fill in "${missing.label}".`);
      return;
    }
    setMode("preview");
    void run({ tool, inputs: values });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy. Select the text and copy it manually.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex items-start gap-3.5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold sm:text-2xl">{item.title}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Input */}
        <section
          aria-label="Input"
          className="rounded-xl border border-border bg-card p-5 shadow-soft transition-shadow duration-300 hover:shadow-lift"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Input
            </h2>
            <button
              type="button"
              onClick={() => setValues({ ...initial, ...example })}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-highlight transition-colors duration-200 hover:bg-accent hover:text-accent-foreground"
            >
              <Wand2 className="size-3.5" /> Try an example
            </button>
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            {fields.map((f) => {
              const id = `${tool}-${f.name}`;
              const value = values[f.name] ?? "";
              return (
                <div key={f.name} className="space-y-1.5">
                  <Label htmlFor={id} id={`${id}-label`}>
                    {f.label}
                    {!f.required && f.type !== "choice" && (
                      <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
                    )}
                  </Label>
                  {f.type === "textarea" && (
                    <Textarea
                      id={id}
                      value={value}
                      rows={f.rows ?? 6}
                      maxLength={20000}
                      placeholder={f.placeholder}
                      onChange={(e) => set(f.name, e.target.value)}
                      className="resize-y bg-background transition-colors duration-200 hover:border-highlight/50"
                    />
                  )}
                  {f.type === "text" && (
                    <Input
                      id={id}
                      value={value}
                      maxLength={300}
                      placeholder={f.placeholder}
                      onChange={(e) => set(f.name, e.target.value)}
                      className="bg-background transition-colors duration-200 hover:border-highlight/50"
                    />
                  )}
                  {f.type === "choice" && (
                    <div
                      role="radiogroup"
                      aria-labelledby={`${id}-label`}
                      className="flex flex-wrap gap-1.5"
                    >
                      {(f.options ?? []).map((opt) => {
                        const selected = value === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => set(f.name, opt)}
                            className={cn(
                              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
                              selected
                                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                                : "border-border bg-background text-muted-foreground hover:border-highlight/60 hover:bg-accent hover:text-accent-foreground",
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {f.hint && <p className="text-xs text-muted-foreground">{f.hint}</p>}
                </div>
              );
            })}
            <div className="flex gap-2 pt-1">
              <Button
                type="submit"
                disabled={busy}
                className="flex-1 transition-all duration-200 hover:-translate-y-0.5 hover:bg-highlight hover:text-highlight-foreground hover:shadow-lift"
              >
                {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {busy ? "Generating…" : submitLabel}
              </Button>
              {busy && (
                <Button type="button" variant="outline" onClick={stop}>
                  <Square /> Stop
                </Button>
              )}
            </div>
          </form>
        </section>

        {/* Output */}
        <section
          aria-label="Output"
          className="flex min-h-[26rem] flex-col rounded-xl border border-border bg-card shadow-soft transition-shadow duration-300 hover:shadow-lift"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-5 py-3">
            <h2 className="truncate text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Output
            </h2>
            <div className="flex shrink-0 items-center gap-1.5">
              <div className="flex rounded-lg bg-muted p-0.5">
                {(
                  [
                    ["preview", "Preview", Eye],
                    ["edit", "Edit", PencilLine],
                  ] as const
                ).map(([key, label, TabIcon]) => (
                  <button
                    key={key}
                    type="button"
                    disabled={!text || busy}
                    aria-pressed={mode === key}
                    onClick={() => setMode(key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 disabled:opacity-50",
                      mode === key
                        ? "bg-card text-foreground shadow-soft"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <TabIcon className="size-3.5" /> {label}
                  </button>
                ))}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!text || busy}
                onClick={copy}
                className="transition-colors duration-200 hover:border-highlight/60 hover:bg-accent hover:text-accent-foreground"
              >
                {copied ? <Check /> : <Copy />} Copy
              </Button>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5">
            {error && (
              <p
                role="alert"
                className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {!text && status === "loading" && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-highlight" />
                Thinking through your request…
              </div>
            )}
            {!text && status !== "loading" && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Icon className="size-5" />
                </div>
                <p className="max-w-xs text-sm text-muted-foreground">{emptyHint}</p>
              </div>
            )}
            {text && mode === "preview" && <Markdown>{text}</Markdown>}
            {text && mode === "edit" && (
              <Textarea
                aria-label="Edit output"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[22rem] flex-1 resize-y bg-background font-mono text-[0.82rem] leading-relaxed"
              />
            )}
          </div>
          <div className="border-t border-border p-4">
            <AiDisclaimer />
          </div>
        </section>
      </div>
    </div>
  );
}
