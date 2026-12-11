import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, PencilLine, ShieldCheck, Zap } from "lucide-react";
import { AiDisclaimer } from "@/components/ai-disclaimer";
import { TOOLS } from "@/lib/tools";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "AI tools for work: draft emails, summarise meetings, plan your week, research topics and chat with a workplace assistant.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "Draft emails, summarise meetings, plan your week, research topics and chat with a workplace assistant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const HOW = [
  {
    icon: Zap,
    title: "Describe the task",
    text: "Give each tool a little context. The more specific you are, the better the result.",
  },
  {
    icon: PencilLine,
    title: "Edit the result",
    text: "Every output can be edited in place and copied with one click.",
  },
  {
    icon: ShieldCheck,
    title: "Review before use",
    text: "You stay in control. Check facts, names and dates before sharing.",
  },
];

function Dashboard() {
  const chat = TOOLS[4]!;
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <section className="relative overflow-hidden rounded-2xl bg-primary px-6 py-8 text-primary-foreground shadow-lift sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-highlight/35 blur-3xl"
        />
        <p className="text-xs font-medium tracking-widest text-primary-foreground/60 uppercase">
          Dashboard
        </p>
        <h1 className="mt-2 max-w-2xl text-2xl font-semibold text-balance sm:text-3xl">
          Get the busywork done in minutes, not hours.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/70">
          Five focused AI tools for everyday work. Pick one below, add your context, and refine the
          result until it is ready to use.
        </p>
        <Link
          to={chat.url}
          className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:shadow-lift"
        >
          Ask the assistant
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </section>

      <div className="mt-8 mb-3 flex items-baseline justify-between">
        <h2 className="text-base font-semibold">Your tools</h2>
        <span className="text-xs text-muted-foreground">{TOOLS.length} available</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.url}
            to={tool.url}
            className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-highlight/50 hover:shadow-lift"
          >
            <div className="flex items-start justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <tool.icon className="size-5" />
              </div>
              <ArrowUpRight className="size-4 text-muted-foreground/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-highlight" />
            </div>
            <h3 className="mt-4 text-[0.95rem] font-semibold">{tool.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
            <span className="mt-4 text-sm font-medium text-highlight opacity-80 transition-opacity duration-200 group-hover:opacity-100">
              Open tool
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mt-9 mb-3 text-base font-semibold">How it works</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {HOW.map((step, i) => (
          <div
            key={step.title}
            className="group rounded-xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:border-highlight/40 hover:shadow-lift"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-foreground">
                {i + 1}
              </span>
              <step.icon className="size-4 text-muted-foreground transition-colors duration-300 group-hover:text-highlight" />
              <h3 className="text-sm font-semibold">{step.title}</h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </div>
        ))}
      </div>

      <AiDisclaimer className="mt-8" />
    </div>
  );
}
