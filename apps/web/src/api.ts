import type { AuthResponse, GameState, ProductionSnapshot } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export const authenticateTelegram = async (initData: string): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/api/auth/telegram`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData })
  });
  if (!response.ok) {
    throw new Error("Auth failed");
  }
  return response.json();
};

export const fetchState = async (token: string): Promise<{ state: GameState; production: ProductionSnapshot }> => {
  const response = await fetch(`${API_URL}/api/state`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) {
    throw new Error("Failed to fetch state");
  }
  return response.json();
};

export const sendAction = async (
  token: string,
  action: { type: string; payload?: Record<string, unknown> }
): Promise<{ state: GameState; production: ProductionSnapshot }> => {
  const response = await fetch(`${API_URL}/api/action`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(action)
  });
  if (!response.ok) {
    throw new Error("Action rejected");
  }
  return response.json();
};

export const resetProgress = async (token: string) => {
  const response = await fetch(`${API_URL}/api/reset`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) {
    throw new Error("Reset failed");
  }
  return response.json();
};

export const exportState = async (token: string) => {
  const response = await fetch(`${API_URL}/api/state/export`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) {
    throw new Error("Export failed");
  }
  return response.json();
};

export const importState = async (token: string, state: Record<string, unknown>) => {
  const response = await fetch(`${API_URL}/api/state/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ state })
  });
  if (!response.ok) {
    throw new Error("Import failed");
  }
  return response.json();
};
