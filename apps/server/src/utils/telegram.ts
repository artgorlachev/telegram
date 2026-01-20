import crypto from "node:crypto";

export type TelegramAuthPayload = {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code?: string;
};

export const validateInitData = (initData: string, botToken: string): TelegramAuthPayload | null => {
  if (!initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;

  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const signature = crypto.createHmac("sha256", secret).update(dataCheckString).digest("hex");

  if (signature !== hash) return null;

  const user = params.get("user");
  if (!user) return null;
  try {
    const parsed = JSON.parse(user) as TelegramAuthPayload;
    return parsed;
  } catch {
    return null;
  }
};
