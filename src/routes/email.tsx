import { createFileRoute } from "@tanstack/react-router";
import { ToolWorkspace, type ToolField } from "@/components/tool-workspace";
import { TOOLS } from "@/lib/tools";

const item = TOOLS[0]!;

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Generate professional emails in a formal, friendly or persuasive tone, then edit and copy them.",
      },
      {
        property: "og:title",
        content: "Smart Email Generator | AI Workplace Productivity Assistant",
      },
      {
        property: "og:description",
        content:
          "Generate professional emails in a formal, friendly or persuasive tone, then edit and copy them.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const fields: ToolField[] = [
  {
    name: "recipient",
    label: "Who is it for?",
    type: "text",
    required: true,
    placeholder: "e.g. Priya, Head of Procurement at Northwind",
  },
  {
    name: "purpose",
    label: "Purpose and key points",
    type: "textarea",
    required: true,
    rows: 6,
    placeholder:
      "What should the email achieve? List the points to cover, any dates, figures or background.",
  },
  { name: "tone", label: "Tone", type: "choice", options: ["Formal", "Friendly", "Persuasive"] },
  { name: "length", label: "Length", type: "choice", options: ["Short", "Medium", "Detailed"] },
  {
    name: "sender",
    label: "Your name",
    type: "text",
    placeholder: "e.g. Sam Carter, Account Manager",
  },
];

function Page() {
  return (
    <ToolWorkspace
      tool="email"
      item={item}
      fields={fields}
      initial={{ tone: "Formal", length: "Medium" }}
      example={{
        recipient: "Priya Nair, Head of Procurement at Northwind Logistics",
        purpose:
          "Follow up on last Tuesday's demo of our route-planning software. She liked the live tracking but was worried about onboarding time. Offer a 30-day pilot for two depots, mention onboarding takes 5 working days, and ask for a 20-minute call next week.",
        tone: "Persuasive",
        length: "Medium",
        sender: "Sam Carter, Account Manager",
      }}
      submitLabel="Generate email"
      emptyHint="Describe the email you need and choose a tone. Your draft will appear here, ready to edit and copy."
    />
  );
}
