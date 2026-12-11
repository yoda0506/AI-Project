import {
  CalendarClock,
  LayoutDashboard,
  Mail,
  MessagesSquare,
  NotebookPen,
  Search,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  short: string;
  url: "/" | "/email" | "/meeting-notes" | "/planner" | "/research" | "/chat";
  icon: LucideIcon;
  description: string;
};

export const DASHBOARD: NavItem = {
  title: "Dashboard",
  short: "Dashboard",
  url: "/",
  icon: LayoutDashboard,
  description: "Overview and shortcuts",
};

export const TOOLS: NavItem[] = [
  {
    title: "Smart Email Generator",
    short: "Email Generator",
    url: "/email",
    icon: Mail,
    description: "Draft ready-to-send emails in a formal, friendly or persuasive tone.",
  },
  {
    title: "Meeting Notes Summarizer",
    short: "Meeting Summarizer",
    url: "/meeting-notes",
    icon: NotebookPen,
    description: "Turn long notes into decisions, action items and deadlines.",
  },
  {
    title: "AI Task Planner",
    short: "Task Planner",
    url: "/planner",
    icon: CalendarClock,
    description: "Prioritise your tasks and get a realistic daily or weekly schedule.",
  },
  {
    title: "AI Research Assistant",
    short: "Research Assistant",
    url: "/research",
    icon: Search,
    description: "Summarise a topic or article with insights and recommendations.",
  },
  {
    title: "AI Chatbot",
    short: "AI Chatbot",
    url: "/chat",
    icon: MessagesSquare,
    description: "Ask your workplace assistant anything and get a practical answer.",
  },
];
