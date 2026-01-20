import { useState } from "react";
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export const AdminPanel = ({ enabled }: { enabled: boolean }) => {
  const [token, setToken] = useState("");
  const [users, setUsers] = useState<Array<{ id: string; telegramId: string; username?: string; eraId: string }>>(
    []
  );

  if (!enabled) return null;

  const load = async () => {
    const response = await fetch(`${API_URL}/api/admin/users`, {
      headers: { "x-admin-token": token }
    });
    if (!response.ok) return;
    const data = await response.json();
    setUsers(data.users);
  };

  return (
    <div className="card space-y-2">
      <h3 className="font-semibold">Admin</h3>
      <input
        className="w-full rounded-xl bg-black/20 px-3 py-2 text-sm"
        placeholder="Admin token"
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <button className="button-secondary w-full" onClick={load}>
        Load users
      </button>
      <div className="space-y-1 text-xs text-tg-hint">
        {users.map((user) => (
          <div key={user.id} className="flex items-center justify-between">
            <span>{user.username || user.telegramId}</span>
            <span>{user.eraId}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
