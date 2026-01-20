import type { GameState } from "./state.js";

export const exportState = (state: GameState): string => {
  return JSON.stringify(state, null, 2);
};

export const importState = (raw: string): GameState => {
  return JSON.parse(raw) as GameState;
};
