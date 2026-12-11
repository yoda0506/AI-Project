import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { assistRequestSchema } from "@/lib/assistant-schema";
import { buildInstructions, buildToolInput } from "@/lib/assistant.server";

function errorResponse(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function friendlyError(error: unknown): { status: number; message: string } {
  if (error instanceof GatewayError) {
    console.error("AI gateway error", JSON.stringify(error.toJSON()));
    if (error.code === "payment_required") {
      return { status: 402, message: "AI credits have run out. Add credits to keep generating." };
    }
    if (error.code === "rate_limited") {
      return { status: 429, message: "Too many requests right now. Please try again in a moment." };
    }
    return { status: 502, message: "The AI service could not complete this request." };
  }
  console.error("Assist error", error);
  return { status: 500, message: "Something went wrong. Please try again." };
}

export const Route = createFileRoute("/api/assist")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return errorResponse(400, "Invalid request.");
        }
        const parsed = assistRequestSchema.safeParse(body);
        if (!parsed.success) return errorResponse(400, "Invalid request.");
        const req = parsed.data;

        const input =
          req.tool === "chat"
            ? (req.messages ?? []).map((m) =>
                m.role === "assistant"
                  ? {
                      role: "assistant" as const,
                      content: [{ type: "output_text" as const, text: m.content }],
                    }
                  : { role: "user" as const, content: m.content },
              )
            : buildToolInput(req);
        if (req.tool === "chat" && input.length === 0) {
          return errorResponse(400, "Invalid request.");
        }

        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: buildInstructions(req.tool),
            input,
            reasoning: { effort: "low" },
          });

          const encoder = new TextEncoder();
          const text = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const event of stream) {
                  if (event.type === "response.output_text.delta") {
                    controller.enqueue(encoder.encode(event.delta));
                  }
                }
              } catch (error) {
                const { message } = friendlyError(error);
                controller.enqueue(encoder.encode(`\n\n> ⚠️ ${message}`));
              } finally {
                controller.close();
              }
            },
          });

          return new Response(text, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          const { status, message } = friendlyError(error);
          return errorResponse(status, message);
        }
      },
    },
  },
});
