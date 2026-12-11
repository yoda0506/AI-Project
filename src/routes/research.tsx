import { createFileRoute } from "@tanstack/react-router";
import { ToolWorkspace, type ToolField } from "@/components/tool-workspace";
import { TOOLS } from "@/lib/tools";

const item = TOOLS[3]!;

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Summarise a topic or article and get insights and practical recommendations.",
      },
      {
        property: "og:title",
        content: "AI Research Assistant | AI Workplace Productivity Assistant",
      },
      {
        property: "og:description",
        content: "Summarise a topic or article and get insights and practical recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const fields: ToolField[] = [
  {
    name: "topic",
    label: "Topic or article text",
    type: "textarea",
    required: true,
    rows: 9,
    placeholder: "Enter a topic or question, or paste an article to analyse…",
  },
  {
    name: "goal",
    label: "What do you need it for?",
    type: "text",
    placeholder: "e.g. Briefing my leadership team on whether to adopt it",
  },
  { name: "depth", label: "Depth", type: "choice", options: ["Brief", "Standard", "In-depth"] },
];

function Page() {
  return (
    <ToolWorkspace
      tool="research"
      item={item}
      fields={fields}
      initial={{ depth: "Standard" }}
      example={{
        topic:
          "The four-day working week: effects on productivity, wellbeing and retention for mid-sized professional services firms.",
        goal: "Deciding whether to propose a six-month pilot to our leadership team (120-person consultancy).",
        depth: "Standard",
      }}
      submitLabel="Research this"
      emptyHint="Enter a topic or paste an article. You will get a summary, key insights and recommendations."
    />
  );
}
