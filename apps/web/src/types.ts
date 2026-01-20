import type { BuildingId, EraId, ResourceId, TechId, WorkerRole } from "@game/data";

export type GameState = {
  eraId: EraId;
  resources: Record<ResourceId, number>;
  capacities: Record<ResourceId, number>;
  buildings: Record<BuildingId, number>;
  techs: Record<TechId, boolean>;
  workers: Record<WorkerRole, number>;
  population: number;
  lastSyncAt: string;
  clickStreak: { windowStart: string; count: number };
};

export type ProductionSnapshot = {
  perSecond: Record<ResourceId, number>;
  clickYield: Record<ResourceId, number>;
  eraBonus: number;
};

export type AuthResponse = {
  token: string;
  profile: {
    id: string;
    telegramId: string;
    username?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    languageCode?: string | null;
  };
  state: GameState;
  production: ProductionSnapshot;
};
