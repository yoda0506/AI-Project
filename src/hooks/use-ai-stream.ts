import { useCallback, useRef, useState } from "react";
import type { AssistRequest } from "@/lib/assistant-schema";

export type StreamStatus = "idle" | "loading" | "streaming" | "error";

/** Calls the assistant and reports text as it arrives. Stops only when the user asks. */
export async function streamAssist(
  body: AssistRequest,
  onText: (full: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch("/api/assist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok || !res.body) {
    let message = "Something went wrong. Please try again.";
    try {
      const data: unknown = await res.json();
      if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      // keep the default message
    }
    throw new Error(message);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    onText(full);
  }
  return full;
}

export function useAiStream() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(async (body: AssistRequest) => {
    const ac = new AbortController();
    controller.current = ac;
    setError(null);
    setText("");
    setStatus("loading");
    try {
      await streamAssist(
        body,
        (full) => {
          setStatus("streaming");
          setText(full);
        },
        ac.signal,
      );
      setStatus("idle");
    } catch (e) {
      if (ac.signal.aborted) {
        setStatus("idle");
        return;
      }
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }, []);

  const stop = useCallback(() => controller.current?.abort(), []);

  return { text, setText, status, error, run, stop };
}
