import { describe, expect, it } from "vitest";
import { applyAction } from "./actions.js";
import { applyOfflineProgress, calculateProduction, defaultState } from "./state.js";

describe("game logic", () => {
  it("applies offline progress with caps", () => {
    const state = defaultState();
    const production = calculateProduction(state);
    const now = new Date(Date.now() + 60_000);
    const updated = applyOfflineProgress(state, now);

    const foodGain = production.perSecond.food * 60;
    expect(updated.resources.food).toBeGreaterThanOrEqual(state.resources.food + foodGain - 1);
    expect(updated.resources.food).toBeLessThanOrEqual(updated.capacities.food);
  });

  it("rejects click spam over limit", () => {
    let state = defaultState();
    const now = new Date();
    for (let i = 0; i < 10; i += 1) {
      const result = applyAction(state, { type: "click" }, now);
      state = result.state;
    }
    expect(state.clickStreak.count).toBeLessThanOrEqual(6);
  });
});
