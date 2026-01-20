import { useState } from "react";
import type { GameState } from "../types";
import { exportState, importState } from "../api";

export const ExportPanel = ({
  state,
  token,
  language
}: {
  state: GameState;
  token: string;
  language: "ru" | "en";
}) => {
  const [data, setData] = useState("");

  return (
    <div className="card space-y-2">
      <h3 className="font-semibold">{language === "ru" ? "Экспорт/Импорт" : "Export/Import"}</h3>
      <button
        className="button-secondary w-full"
        onClick={async () => {
          const result = await exportState(token);
          setData(JSON.stringify(result.state, null, 2));
        }}
      >
        {language === "ru" ? "Экспортировать" : "Export"}
      </button>
      <textarea
        className="min-h-[120px] w-full rounded-xl bg-black/20 p-2 text-xs"
        value={data}
        onChange={(event) => setData(event.target.value)}
        placeholder={language === "ru" ? "Вставьте JSON для импорта" : "Paste JSON to import"}
      />
      <button
        className="button-secondary w-full"
        onClick={async () => {
          try {
            const parsed = JSON.parse(data);
            await importState(token, parsed);
            alert(
              language === "ru"
                ? "Импорт выполнен. Перезайдите, чтобы увидеть изменения."
                : "Import complete. Reopen to see changes."
            );
          } catch {
            alert(
              language === "ru"
                ? "Некорректный JSON или ошибка импорта"
                : "Invalid JSON or import error"
            );
          }
        }}
      >
        {language === "ru" ? "Импортировать" : "Import"}
      </button>
    </div>
  );
};
