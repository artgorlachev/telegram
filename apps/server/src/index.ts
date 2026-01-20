import "dotenv/config";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import morgan from "morgan";
import { z } from "zod";
import { prisma } from "./db.js";
import { applyAction, type ActionRequest } from "./game/actions.js";
import { applyOfflineProgress, calculateProduction, defaultState, type GameState } from "./game/state.js";
import importExportRoutes from "./routes/import-export.js";
import { validateInitData } from "./utils/telegram.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";
const BOT_TOKEN = process.env.BOT_TOKEN ?? "";
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? "";

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

const authSchema = z.object({ initData: z.string().min(1) });

const actionSchema = z.object({
  type: z.enum(["click", "build", "research", "assign_workers", "advance_era", "reset"]),
  payload: z.record(z.any()).optional()
});

const resetSchema = z.object({});

const getOrCreateState = async (userId: string): Promise<GameState> => {
  const existing = await prisma.gameState.findUnique({ where: { userId } });
  if (existing) {
    return existing.data as GameState;
  }
  const state = defaultState();
  await prisma.gameState.create({ data: { userId, data: state } });
  return state;
};

const saveState = async (userId: string, state: GameState) => {
  await prisma.gameState.update({ where: { userId }, data: { data: state } });
};

const signToken = (userId: string) => {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "30d" });
};

const authMiddleware: express.RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Missing authorization" });
  const [, token] = authHeader.split(" ");
  if (!token) return res.status(401).json({ error: "Invalid authorization" });
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) return res.status(401).json({ error: "User not found" });
    res.locals.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized" });
  }
};

app.post("/api/auth/telegram", async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }
  if (!BOT_TOKEN) {
    return res.status(500).json({ error: "BOT_TOKEN is missing" });
  }
  const authPayload = validateInitData(parsed.data.initData, BOT_TOKEN);
  if (!authPayload) {
    return res.status(401).json({ error: "Invalid Telegram initData" });
  }

  const telegramId = String(authPayload.id);
  const user = await prisma.user.upsert({
    where: { telegramId },
    update: {
      username: authPayload.username,
      firstName: authPayload.first_name,
      lastName: authPayload.last_name,
      languageCode: authPayload.language_code
    },
    create: {
      telegramId,
      username: authPayload.username,
      firstName: authPayload.first_name,
      lastName: authPayload.last_name,
      languageCode: authPayload.language_code
    }
  });

  const state = await getOrCreateState(user.id);
  const token = signToken(user.id);
  const production = calculateProduction(state);

  res.json({
    token,
    profile: {
      id: user.id,
      telegramId: user.telegramId,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      languageCode: user.languageCode
    },
    state,
    production
  });
});

app.get("/api/state", authMiddleware, async (req, res) => {
  const user = res.locals.user as { id: string };
  const stored = await getOrCreateState(user.id);
  const now = new Date();
  const updated = applyOfflineProgress(stored, now);
  if (updated.lastSyncAt !== stored.lastSyncAt) {
    await saveState(user.id, updated);
  }
  const production = calculateProduction(updated);
  res.json({ state: updated, production });
});

app.post("/api/action", authMiddleware, async (req, res) => {
  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid action" });
  }
  const user = res.locals.user as { id: string };
  const stored = await getOrCreateState(user.id);
  const action = parsed.data as ActionRequest;

  const result = applyAction(stored, action, new Date());
  await saveState(user.id, result.state);

  await prisma.event.create({
    data: {
      userId: user.id,
      type: action.type,
      payload: action.payload ?? {}
    }
  });

  res.json(result);
});

app.post("/api/reset", authMiddleware, async (req, res) => {
  const parsed = resetSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }
  const user = res.locals.user as { id: string };
  const state = defaultState();
  await saveState(user.id, state);
  res.json({ state, production: calculateProduction(state) });
});

app.get("/api/profile", authMiddleware, async (req, res) => {
  const user = res.locals.user as { id: string };
  const stored = await getOrCreateState(user.id);
  res.json({
    eraId: stored.eraId,
    resources: stored.resources
  });
});

app.use("/api/state", authMiddleware, importExportRoutes);

app.get("/api/bot/profile", async (req, res) => {
  const token = req.headers["x-bot-token"];
  if (!BOT_TOKEN || token !== BOT_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const telegramId = req.query.telegramId;
  if (!telegramId || typeof telegramId !== "string") {
    return res.status(400).json({ error: "Missing telegramId" });
  }
  const user = await prisma.user.findUnique({ where: { telegramId } });
  if (!user) return res.status(404).json({ error: "User not found" });
  const stored = await getOrCreateState(user.id);
  res.json({
    eraId: stored.eraId,
    resources: stored.resources
  });
});

app.get("/api/admin/users", async (req, res) => {
  const token = req.headers["x-admin-token"];
  if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const users = await prisma.user.findMany({
    include: { state: true }
  });
  res.json({
    users: users.map((user) => ({
      id: user.id,
      telegramId: user.telegramId,
      username: user.username,
      eraId: (user.state?.data as GameState | undefined)?.eraId ?? "stone"
    }))
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
