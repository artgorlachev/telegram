import type { ProductionSnapshot } from "../types";

export const OfflineBanner = ({
  lastSyncAt,
  production,
  language
}: {
  lastSyncAt: string;
  production: ProductionSnapshot;
  language: "ru" | "en";
}) => {
  const lastSync = new Date(lastSyncAt);
  const secondsAway = Math.max(0, (Date.now() - lastSync.getTime()) / 1000);
  if (secondsAway < 30) return null;
  const cappedSeconds = Math.min(secondsAway, 8 * 60 * 60);
  const foodGain = production.perSecond.food * cappedSeconds;

  return (
    <div className="card bg-emerald-500/15 text-emerald-100">
      <h2 className="text-sm font-semibold">
        {language === "ru" ? "Оффлайн-прогресс" : "Offline progress"}
      </h2>
      <p className="text-xs text-emerald-100/80">
        {language === "ru"
          ? `За время отсутствия начислено ~${Math.floor(foodGain)} еды (лимит 8 часов).`
          : `You earned ~${Math.floor(foodGain)} food while offline (8h cap).`}
      </p>
    </div>
  );
};
