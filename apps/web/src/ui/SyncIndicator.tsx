import clsx from "clsx";

export const SyncIndicator = ({ status }: { status: "idle" | "syncing" | "error" }) => {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs",
        status === "syncing" && "bg-blue-500/20 text-blue-200",
        status === "error" && "bg-red-500/20 text-red-200",
        status === "idle" && "bg-emerald-500/20 text-emerald-200"
      )}
    >
      <span
        className={clsx(
          "h-2 w-2 rounded-full",
          status === "syncing" && "animate-pulse bg-blue-400",
          status === "error" && "bg-red-400",
          status === "idle" && "bg-emerald-400"
        )}
      />
      {status === "syncing" && "Синхронизация"}
      {status === "error" && "Ошибка"}
      {status === "idle" && "Онлайн"}
    </span>
  );
};
