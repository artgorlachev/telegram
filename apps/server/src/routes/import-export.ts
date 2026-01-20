import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import type { GameState } from "../game/state.js";

const router = Router();

const exportSchema = z.object({});

router.post("/export", async (req, res) => {
  const parsed = exportSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }
  const user = res.locals.user as { id: string } | undefined;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const state = await prisma.gameState.findUnique({ where: { userId: user.id } });
  if (!state) return res.status(404).json({ error: "State not found" });
  res.json({ state: state.data });
});

const importSchema = z.object({ state: z.record(z.any()) });

router.post("/import", async (req, res) => {
  const parsed = importSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }
  const user = res.locals.user as { id: string } | undefined;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const state = parsed.data.state as GameState;
  await prisma.gameState.update({ where: { userId: user.id }, data: { data: state } });
  res.json({ ok: true });
});

export default router;
