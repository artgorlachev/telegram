import {
  buildings,
  eras,
  techs,
  type BuildingId,
  type EraId,
  type TechId,
  type WorkerRole
} from "@game/data";
import {
  applyCost,
  applyOfflineProgress,
  availableWorkers,
  calculateCapacities,
  calculateProduction,
  canAfford,
  defaultState,
  isEraUnlocked,
  type GameState
} from "./state.js";

export type ActionRequest =
  | { type: "click" }
  | { type: "build"; payload: { buildingId: BuildingId } }
  | { type: "research"; payload: { techId: TechId } }
  | { type: "assign_workers"; payload: { role: WorkerRole; count: number } }
  | { type: "advance_era"; payload: { eraId: EraId } }
  | { type: "reset" };

export type ActionResult = {
  state: GameState;
  production: ReturnType<typeof calculateProduction>;
};

const CLICK_WINDOW_SECONDS = 2;
const MAX_CLICKS_PER_WINDOW = 6;

export const applyAction = (state: GameState, action: ActionRequest, now: Date): ActionResult => {
  let nextState = applyOfflineProgress(state, now);
  if (action.type === "reset") {
    nextState = defaultState();
    return { state: nextState, production: calculateProduction(nextState) };
  }

  switch (action.type) {
    case "click": {
      const windowStart = new Date(nextState.clickStreak.windowStart);
      const elapsed = (now.getTime() - windowStart.getTime()) / 1000;
      let count = nextState.clickStreak.count;
      let windowStartDate = windowStart;

      if (elapsed > CLICK_WINDOW_SECONDS) {
        count = 0;
        windowStartDate = now;
      }

      if (count >= MAX_CLICKS_PER_WINDOW) {
        return { state: nextState, production: calculateProduction(nextState) };
      }

      const production = calculateProduction(nextState);
      const nextResources = { ...nextState.resources };
      for (const [resourceId, amount] of Object.entries(production.clickYield)) {
        const id = resourceId as keyof typeof nextResources;
        nextResources[id] = Math.min(
          nextResources[id] + amount,
          nextState.capacities[id]
        );
      }

      nextState = {
        ...nextState,
        resources: nextResources,
        clickStreak: { windowStart: windowStartDate.toISOString(), count: count + 1 }
      };
      break;
    }
    case "build": {
      const building = buildings.find((entry) => entry.id === action.payload.buildingId);
      if (!building) break;
      if (!canAfford(nextState, building.cost)) break;
      nextState = applyCost(nextState, building.cost);
      nextState.buildings = {
        ...nextState.buildings,
        [building.id]: (nextState.buildings[building.id] ?? 0) + 1
      };
      nextState.capacities = calculateCapacities({ buildings: nextState.buildings });
      break;
    }
    case "research": {
      const tech = techs.find((entry) => entry.id === action.payload.techId);
      if (!tech) break;
      if (nextState.techs[tech.id]) break;
      if (tech.requires?.some((req) => !nextState.techs[req])) break;
      if (!canAfford(nextState, tech.cost)) break;
      nextState = applyCost(nextState, tech.cost);
      nextState.techs = { ...nextState.techs, [tech.id]: true };
      break;
    }
    case "assign_workers": {
      const { role, count } = action.payload;
      if (count < 0) break;
      const currentAssigned = nextState.workers[role] ?? 0;
      const delta = count - currentAssigned;
      if (delta > availableWorkers(nextState)) break;
      nextState.workers = { ...nextState.workers, [role]: count };
      break;
    }
    case "advance_era": {
      const era = eras.find((entry) => entry.id === action.payload.eraId);
      if (!era) break;
      if (!isEraUnlocked(era.id, nextState)) break;
      if (era.id === nextState.eraId) break;
      nextState = applyCost(nextState, era.requirements.resources);
      nextState.eraId = era.id;
      break;
    }
  }

  return { state: nextState, production: calculateProduction(nextState) };
};
