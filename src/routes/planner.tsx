import { createFileRoute } from "@tanstack/react-router";
import { ToolWorkspace, type ToolField } from "@/components/tool-workspace";
import { TOOLS } from "@/lib/tools";

const item = TOOLS[2]!;

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Prioritise your tasks and generate an organised daily or weekly schedule.",
      },
      { property: "og:title", content: "AI Task Planner | AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "Prioritise your tasks and generate an organised daily or weekly schedule.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const fields: ToolField[] = [
  {
    name: "tasks",
    label: "Your tasks",
    type: "textarea",
    required: true,
    rows: 8,
    placeholder: "One task per line. Add deadlines or time estimates if you know them.",
    hint: "Tip: mention deadlines and how long things take for a sharper plan.",
  },
  { name: "horizon", label: "Plan type", type: "choice", options: ["Daily", "Weekly"] },
  { name: "hours", label: "Working hours", type: "text", placeholder: "e.g. 9:00 to 17:30" },
  {
    name: "constraints",
    label: "Fixed commitments",
    type: "textarea",
    rows: 3,
    placeholder: "e.g. Team stand-up 9:30 to 9:45, dentist Wednesday 14:00",
  },
];

function Page() {
  return (
    <ToolWorkspace
      tool="planner"
      item={item}
      fields={fields}
      initial={{ horizon: "Daily" }}
      example={{
        tasks:
          "Finish client proposal for Acme (due tomorrow 10:00, about 2 hours left)\nReview Jordan's pull request (30 min)\nPrepare slides for Thursday's team update\nReply to supplier about the delayed invoice\nBook travel for the Berlin conference\nClear inbox\nWrite quarterly self-review (due Friday)",
        horizon: "Daily",
        hours: "9:00 to 17:30",
        constraints: "Stand-up 9:30 to 9:45. 1:1 with manager 15:00 to 15:30.",
      }}
      submitLabel="Build my plan"
      emptyHint="List your tasks and pick daily or weekly. You will get priorities and a time-blocked schedule."
    />
  );
}
