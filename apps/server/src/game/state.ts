import {
  baseClickYield,
  basePopulationGrowth,
  buildings,
  eras,
  offlineProgressLimitSeconds,
  resources,
  techs,
  workers,
  type BuildingId,
  type EraId,
  type ResourceId,
  type TechId,
  type WorkerRole
} from "@game/data";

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

export const createEmptyRecord = <T extends string>(
  ids: readonly T[],
  initialValue: number
): Record<T, number> => {
  return ids.reduce((acc, id) => {
    acc[id] = initialValue;
    return acc;
  }, {} as Record<T, number>);
};

export const defaultState = (): GameState => {
  const resourceIds = resources.map((resource) => resource.id);
  const buildingIds = buildings.map((building) => building.id);
  const techIds = techs.map((tech) => tech.id);
  const workerIds = workers.map((worker) => worker.id);

  const resourcesBase = createEmptyRecord(resourceIds, 0);
  resourcesBase.food = 30;
  resourcesBase.wood = 20;
  resourcesBase.stone = 10;
  resourcesBase.hides = 10;
  resourcesBase.population = 6;

  return {
    eraId: "stone",
    resources: resourcesBase,
    capacities: calculateCapacities({
      buildings: createEmptyRecord(buildingIds, 0)
    }),
    buildings: createEmptyRecord(buildingIds, 0),
    techs: techIds.reduce((acc, id) => {
      acc[id] = false;
      return acc;
    }, {} as Record<TechId, boolean>),
    workers: createEmptyRecord(workerIds, 0),
    population: 6,
    lastSyncAt: new Date().toISOString(),
    clickStreak: { windowStart: new Date().toISOString(), count: 0 }
  };
};

export const calculateCapacities = ({
  buildings: buildingLevels
}: {
  buildings: Record<BuildingId, number>;
}): Record<ResourceId, number> => {
  const capacities = createEmptyRecord(resources.map((resource) => resource.id), 0);
  for (const resource of resources) {
    capacities[resource.id] = resource.baseCapacity;
  }
  for (const building of buildings) {
    const level = buildingLevels[building.id] ?? 0;
    if (!level || !building.storageBonus) continue;
    for (const [resourceId, bonus] of Object.entries(building.storageBonus)) {
      const id = resourceId as ResourceId;
      capacities[id] += bonus * level;
    }
  }
  return capacities;
};

export const calculateProduction = (state: GameState): ProductionSnapshot => {
  const perSecond = createEmptyRecord(resources.map((resource) => resource.id), 0);
  const era = eras.find((entry) => entry.id === state.eraId);
  const eraBonus = era?.bonus ?? 1;

  for (const building of buildings) {
    const level = state.buildings[building.id] ?? 0;
    if (!level) continue;
    for (const [resourceId, amount] of Object.entries(building.produces)) {
      const id = resourceId as ResourceId;
      perSecond[id] += amount * level;
    }
    if (building.populationBonus) {
      perSecond.population += building.populationBonus * level * basePopulationGrowth;
    }
  }

  for (const worker of workers) {
    const assigned = state.workers[worker.id] ?? 0;
    if (!assigned) continue;
    for (const resourceId of worker.affects) {
      perSecond[resourceId] += perSecond[resourceId] * assigned * worker.bonusPerWorker;
    }
  }

  for (const resourceId of Object.keys(perSecond) as ResourceId[]) {
    perSecond[resourceId] *= eraBonus;
  }

  const clickYield: Record<ResourceId, number> = createEmptyRecord(
    resources.map((resource) => resource.id),
    0
  );
  for (const [resourceId, amount] of Object.entries(baseClickYield)) {
    const id = resourceId as ResourceId;
    clickYield[id] = amount * eraBonus;
  }

  return { perSecond, clickYield, eraBonus };
};

export const applyOfflineProgress = (state: GameState, now: Date): GameState => {
  const lastSync = new Date(state.lastSyncAt);
  const elapsedSeconds = Math.max(0, (now.getTime() - lastSync.getTime()) / 1000);
  const cappedSeconds = Math.min(elapsedSeconds, offlineProgressLimitSeconds);
  if (cappedSeconds <= 0) {
    return state;
  }

  const production = calculateProduction(state);
  const nextResources = { ...state.resources };
  for (const [resourceId, perSecond] of Object.entries(production.perSecond)) {
    const id = resourceId as ResourceId;
    const raw = nextResources[id] + perSecond * cappedSeconds;
    nextResources[id] = Math.min(raw, state.capacities[id]);
  }

  const populationCap = state.capacities.population;
  nextResources.population = Math.min(nextResources.population, populationCap);

  return {
    ...state,
    resources: nextResources,
    lastSyncAt: now.toISOString()
  };
};

export const availableWorkers = (state: GameState): number => {
  const assigned = Object.values(state.workers).reduce((sum, value) => sum + value, 0);
  return Math.max(0, Math.floor(state.resources.population) - assigned);
};

export const isEraUnlocked = (eraId: EraId, state: GameState): boolean => {
  const era = eras.find((entry) => entry.id === eraId);
  if (!era) return false;
  if (!state.techs[era.requirements.techId]) return false;
  if (state.resources.population < era.requirements.population) return false;
  for (const [resourceId, amount] of Object.entries(era.requirements.resources)) {
    const id = resourceId as ResourceId;
    if ((state.resources[id] ?? 0) < amount) return false;
  }
  return true;
};

export const canAfford = (
  state: GameState,
  cost: Partial<Record<ResourceId, number>>
): boolean => {
  for (const [resourceId, amount] of Object.entries(cost)) {
    const id = resourceId as ResourceId;
    if ((state.resources[id] ?? 0) < amount) {
      return false;
    }
  }
  return true;
};

export const applyCost = (
  state: GameState,
  cost: Partial<Record<ResourceId, number>>
): GameState => {
  const nextResources = { ...state.resources };
  for (const [resourceId, amount] of Object.entries(cost)) {
    const id = resourceId as ResourceId;
    nextResources[id] = Math.max(0, (nextResources[id] ?? 0) - amount);
  }
  return { ...state, resources: nextResources };
};
