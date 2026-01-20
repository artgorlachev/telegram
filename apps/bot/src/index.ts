import "dotenv/config";
import axios from "axios";
import { Telegraf, Markup } from "telegraf";

const BOT_TOKEN = process.env.BOT_TOKEN ?? "";
const WEBAPP_URL = process.env.WEBAPP_URL ?? "";
const SERVER_URL = process.env.SERVER_URL ?? "http://localhost:3001";

if (!BOT_TOKEN) {
  throw new Error("BOT_TOKEN is required");
}

const bot = new Telegraf(BOT_TOKEN);

bot.start(async (ctx) => {
  await ctx.reply(
    "Добро пожаловать в поселение! Нажмите кнопку, чтобы открыть игру.",
    Markup.keyboard([Markup.button.webApp("Открыть игру", WEBAPP_URL)]).resize()
  );
});

bot.command("help", async (ctx) => {
  await ctx.reply(
    "Команды:\n/start — открыть игру\n/profile — показать прогресс\n/help — помощь"
  );
});

bot.command("profile", async (ctx) => {
  const telegramId = String(ctx.from?.id ?? "");
  if (!telegramId) {
    await ctx.reply("Не удалось определить пользователя.");
    return;
  }

  try {
    const response = await axios.get(`${SERVER_URL}/api/bot/profile`, {
      headers: { "x-bot-token": BOT_TOKEN },
      params: { telegramId }
    });
    const { eraId, resources } = response.data as {
      eraId: string;
      resources: Record<string, number>;
    };

    await ctx.reply(
      `Эпоха: ${eraId}\n` +
        `Еда: ${Math.floor(resources.food ?? 0)}\n` +
        `Дерево: ${Math.floor(resources.wood ?? 0)}\n` +
        `Камень: ${Math.floor(resources.stone ?? 0)}\n` +
        `Наука: ${Math.floor(resources.science ?? 0)}\n` +
        `Население: ${Math.floor(resources.population ?? 0)}`
    );
  } catch (error) {
    await ctx.reply("Профиль пока недоступен. Откройте игру хотя бы раз.");
  }
});

bot.launch();

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
