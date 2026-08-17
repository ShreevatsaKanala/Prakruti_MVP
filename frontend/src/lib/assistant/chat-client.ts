import {
  buildAssistantReply,
  type AssistantContext,
  type AssistantMessage,
} from "@/lib/assistant/engine";
import type { PrakrutiApiClient } from "@/lib/api";

export async function resolveAnkurReply(
  api: PrakrutiApiClient,
  prompt: string,
  ctx: AssistantContext,
  farmId?: string | null,
): Promise<AssistantMessage> {
  const trimmed = prompt.trim();
  try {
    const response = await api.chatAssistant({
      message: trimmed,
      farm_id: farmId ?? undefined,
    });
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role: "assistant",
      text: response.text,
      demo: response.source === "template",
    };
  } catch {
    return buildAssistantReply(trimmed, ctx);
  }
}
