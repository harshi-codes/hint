import { logger } from "@/lib/logger";

export async function sendTelegramNotification(
  message: string,
  traceId: string
): Promise<{ success: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    logger.warn("Telegram notification skipped: Bot token or Chat ID is not configured in environment.", {
      traceId,
      messagePreview: message.substring(0, 100),
    });
    // Print the message to output for development testing visibility
    console.log(`[TELEGRAM NOTIFICATION MOCK - NO CONFIG]\n${message}\n------------------------------`);
    return { success: true }; // return success true for development mock
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      logger.error(`Telegram API error: status ${response.status}`, {
        traceId,
        error: text,
      });
      return { success: false, error: `Telegram status ${response.status}: ${text}` };
    }

    const data = await response.json();
    if (!data.ok) {
      logger.error("Telegram API returned ok=false", { traceId, error: data });
      return { success: false, error: data.description || "Telegram API return error" };
    }

    logger.info("Telegram notification sent successfully", { traceId });
    return { success: true };
  } catch (error: any) {
    logger.error("Failed to send Telegram notification", { traceId, error });
    return { success: false, error: error.message || String(error) };
  }
}
