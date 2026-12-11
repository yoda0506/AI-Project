import { z } from "zod";

export const TOOL_IDS = ["email", "meeting", "planner", "research", "chat"] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export const assistRequestSchema = z.object({
  tool: z.enum(TOOL_IDS),
  inputs: z.record(z.string().max(60), z.string().max(20000)).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(20000),
      }),
    )
    .max(40)
    .optional(),
});

export type AssistRequest = z.infer<typeof assistRequestSchema>;
export type ChatMessage = { role: "user" | "assistant"; content: string };
