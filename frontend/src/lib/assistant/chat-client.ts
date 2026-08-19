import {
  buildAssistantReply,
  type AssistantContext,
  type AssistantMessage,
} from "@/lib/assistant/engine";
import type { PrakrutiApiClient } from "@/lib/api";
import { getStoredLocale } from "@/lib/i18n/locale";

export async function resolveAnkurReply(
  api: PrakrutiApiClient,
  prompt: string,
  ctx: AssistantContext,
  farmId?: string | null,
  history: Array<{ role: "user" | "assistant"; text: string }> = [],
): Promise<AssistantMessage> {
  const trimmed = prompt.trim();
  const language = getStoredLocale();
  const prior =
    history.at(-1)?.role === "user" && history.at(-1)?.text === trimmed
      ? history.slice(0, -1)
      : history;
  try {
    const response = await api.chatAssistant({
      message: trimmed,
      farm_id: farmId ?? undefined,
      language,
      history: prior.slice(-12).map((turn) => ({ role: turn.role, content: turn.text })),
    });
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role: "assistant",
      text: response.text,
    };
  } catch {
    return buildAssistantReply(trimmed, ctx, language);
  }
}
