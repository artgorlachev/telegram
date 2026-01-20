import type { GameState, ProductionSnapshot } from "./types";
import { buildings, resources, techs, workers } from "@game/data";

const resourceIds = resources.map((resource) => resource.id);
const buildingIds = buildings.map((building) => building.id);
const techIds = techs.map((tech) => tech.id);
const workerIds = workers.map((worker) => worker.id);

const emptyRecord = <T extends string>(ids: T[], value: number): Record<T, number> => {
  return ids.reduce((acc, id) => {
    acc[id] = value;
    return acc;
  }, {} as Record<T, number>);
};

export const mockState: GameState = {
  eraId: "bronze",
  resources: {
    ...emptyRecord(resourceIds, 0),
    food: 120,
    wood: 80,
    stone: 60,
    clay: 40,
    hides: 20,
    metal: 35,
    science: 55,
    gold: 10,
    population: 12,
    influence: 0,
    coal: 0,
    energy: 0
  },
  capacities: {
    ...emptyRecord(resourceIds, 200),
    food: 260,
    wood: 220,
    stone: 180,
    clay: 160,
    metal: 120,
    science: 140,
    population: 20
  },
  buildings: {
    ...emptyRecord(buildingIds, 0),
    hut: 2,
    lumberCamp: 2,
    quarry: 1,
    storage: 1,
    farm: 1
  },
  techs: techIds.reduce((acc, id) => {
    acc[id] = id === "fire" || id === "stoneTools";
    return acc;
  }, {} as Record<typeof techIds[number], boolean>),
  workers: {
    ...emptyRecord(workerIds, 0),
    gatherer: 3,
    woodcutter: 2,
    miner: 1,
    scholar: 1,
    merchant: 0
  },
  population: 12,
  lastSyncAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  clickStreak: { windowStart: new Date().toISOString(), count: 0 }
};

export const mockProduction: ProductionSnapshot = {
  perSecond: {
    ...emptyRecord(resourceIds, 0),
    food: 1.4,
    wood: 1.1,
    stone: 0.7,
    clay: 0.5,
    metal: 0.3,
    science: 0.4,
    population: 0.03,
    gold: 0.1,
    influence: 0
  },
  clickYield: {
    ...emptyRecord(resourceIds, 0),
    food: 1.3,
    wood: 0.5
  },
  eraBonus: 1.1
};
