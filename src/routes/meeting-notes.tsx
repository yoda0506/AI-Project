import { createFileRoute } from "@tanstack/react-router";
import { ToolWorkspace, type ToolField } from "@/components/tool-workspace";
import { TOOLS } from "@/lib/tools";

const item = TOOLS[1]!;

export const Route = createFileRoute("/meeting-notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Summarise long meeting notes and extract key decisions, action items and deadlines.",
      },
      {
        property: "og:title",
        content: "Meeting Notes Summarizer | AI Workplace Productivity Assistant",
      },
      {
        property: "og:description",
        content:
          "Summarise long meeting notes and extract key decisions, action items and deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const fields: ToolField[] = [
  {
    name: "title",
    label: "Meeting title",
    type: "text",
    placeholder: "e.g. Q3 website relaunch sync",
  },
  {
    name: "notes",
    label: "Meeting notes or transcript",
    type: "textarea",
    required: true,
    rows: 14,
    placeholder: "Paste your raw notes or transcript here…",
  },
];

function Page() {
  return (
    <ToolWorkspace
      tool="meeting"
      item={item}
      fields={fields}
      initial={{}}
      example={{
        title: "Website relaunch weekly sync",
        notes:
          "Attendees: Maya (PM), Tom (design), Aisha (dev), Luca (marketing)\n\n- Tom showed new homepage mockups. Everyone prefers version B with the shorter hero. Agreed to go with B.\n- Aisha says checkout rebuild is behind by about a week because of the payment provider's API change. She needs sandbox credentials from finance.\n- Luca wants launch moved so it doesn't clash with the trade show on 14 March. Agreed new launch date is 21 March.\n- Maya to update the project plan and tell stakeholders by Friday.\n- Tom to deliver final homepage assets by 28 Feb.\n- Luca to draft launch email sequence, first draft 5 March.\n- Nobody is sure who owns the cookie banner copy. Legal review may be needed.\n- Budget for extra QA contractor discussed but not decided, revisit next week.",
      }}
      submitLabel="Summarise notes"
      emptyHint="Paste your meeting notes to get a summary with decisions, action items and deadlines."
    />
  );
}
