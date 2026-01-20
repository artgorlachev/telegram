import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import {
  buildings,
  eras,
  resources,
  techs,
  workers,
  type BuildingId,
  type EraId,
  type TechId,
  type WorkerRole
} from "@game/data";
import { authenticateTelegram, fetchState, resetProgress, sendAction } from "../api";
import type { GameState, ProductionSnapshot } from "../types";
import { useTelegramTheme, useToasts } from "./hooks";
import { OfflineBanner } from "./OfflineBanner";
import { AdminPanel } from "./AdminPanel";
import { ExportPanel } from "./ExportPanel";
import { SyncIndicator } from "./SyncIndicator";
import { mockProduction, mockState } from "../mockState";

const tabs = [
  { id: "city", label: { ru: "Город", en: "City" } },
  { id: "buildings", label: { ru: "Здания", en: "Buildings" } },
  { id: "research", label: { ru: "Исследования", en: "Research" } },
  { id: "workers", label: { ru: "Население", en: "Population" } },
  { id: "era", label: { ru: "Эпоха", en: "Era" } },
  { id: "resources", label: { ru: "Ресурсы", en: "Resources" } },
  { id: "settings", label: { ru: "Настройки", en: "Settings" } }
] as const;

type TabId = (typeof tabs)[number]["id"];

type SyncState = "idle" | "syncing" | "error";

const languageFallback = (lang?: string | null) => (lang?.startsWith("ru") ? "ru" : "en");

export const App = () => {
  useTelegramTheme();
  const { toasts, pushToast } = useToasts();
  const [tab, setTab] = useState<TabId>("city");
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [production, setProduction] = useState<ProductionSnapshot | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [language, setLanguage] = useState<"ru" | "en">("ru");

  const t = (label: { ru: string; en: string }) => label[language];

  useEffect(() => {
    const init = async () => {
      try {
        const tg = (window as any).Telegram?.WebApp;
        const initData = tg?.initData ?? "";
        if (!initData && import.meta.env.VITE_DEV_FAKE === "true") {
          setToken("dev-token");
          setState(mockState);
          setProduction(mockProduction);
          return;
        }
        const auth = await authenticateTelegram(initData);
        setToken(auth.token);
        setState(auth.state);
        setProduction(auth.production);
        setLanguage(languageFallback(auth.profile.languageCode));
      } catch (error) {
        pushToast("Ошибка авторизации. Запустите через Telegram.", "error");
      }
    };
    init();
  }, [pushToast]);

  useEffect(() => {
    if (!token || token === "dev-token") return;
    const interval = setInterval(async () => {
      try {
        setSyncState("syncing");
        const data = await fetchState(token);
        setState(data.state);
        setProduction(data.production);
        setSyncState("idle");
      } catch (error) {
        setSyncState("error");
      }
    }, 10_000);
    return () => clearInterval(interval);
  }, [token]);

  const handleAction = async (action: { type: string; payload?: Record<string, unknown> }) => {
    if (!token) return;
    if (token === "dev-token") {
      pushToast("Демо-режим: сервер недоступен.", "error");
      return;
    }
    try {
      setSyncState("syncing");
      const result = await sendAction(token, action);
      setState(result.state);
      setProduction(result.production);
      setSyncState("idle");
    } catch (error) {
      setSyncState("error");
      pushToast("Действие отклонено сервером.", "error");
    }
  };

  const handleReset = async () => {
    if (!token) return;
    if (token === "dev-token") {
      pushToast("Демо-режим: сброс отключен.", "error");
      return;
    }
    try {
      setSyncState("syncing");
      const result = await resetProgress(token);
      setState(result.state);
      setProduction(result.production);
      setSyncState("idle");
      pushToast("Прогресс сброшен", "success");
    } catch (error) {
      setSyncState("error");
    }
  };

  const availablePopulation = useMemo(() => {
    if (!state) return 0;
    const assigned = Object.values(state.workers).reduce((sum, value) => sum + value, 0);
    return Math.max(0, Math.floor(state.resources.population) - assigned);
  }, [state]);

  if (!state || !production) {
    return (
      <div className="min-h-screen p-6">
        <div className="card text-center">Загрузка...</div>
      </div>
    );
  }

  const era = eras.find((entry) => entry.id === state.eraId)!;

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-tg-bg/90 p-4 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-tg-hint">{t(era.name)}</p>
            <h1 className="text-lg font-semibold">{t({ ru: "Поселение", en: "Settlement" })}</h1>
          </div>
          <SyncIndicator status={syncState} />
        </div>
      </header>

      <main className="space-y-4 p-4">
        <OfflineBanner lastSyncAt={state.lastSyncAt} production={production} language={language} />
        {tab === "city" && (
          <section className="space-y-4">
            <div className="card">
              <h2 className="text-base font-semibold">{t({ ru: "Общий статус", en: "Overview" })}</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-tg-hint">{t({ ru: "Население", en: "Population" })}</p>
                  <p className="text-lg font-semibold">{Math.floor(state.resources.population)}</p>
                </div>
                <div>
                  <p className="text-tg-hint">{t({ ru: "Свободные", en: "Free" })}</p>
                  <p className="text-lg font-semibold">{availablePopulation}</p>
                </div>
                <div>
                  <p className="text-tg-hint">{t({ ru: "Эпоха бонус", en: "Era bonus" })}</p>
                  <p className="text-lg font-semibold">x{production.eraBonus.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-tg-hint">{t({ ru: "Клик", en: "Click" })}</p>
                  <p className="text-lg font-semibold">+{production.clickYield.food.toFixed(1)} еда</p>
                </div>
              </div>
            </div>

            <div className="card space-y-3">
              <h2 className="text-base font-semibold">{t({ ru: "Добыча", en: "Production" })}</h2>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {resources.map((resource) => (
                  <div key={resource.id} className="flex items-center justify-between">
                    <span className="text-tg-hint">{t(resource.name)}</span>
                    <span>{production.perSecond[resource.id].toFixed(2)}/с</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <button
                className="button-primary w-full text-base"
                onClick={() => handleAction({ type: "click" })}
              >
                {t({ ru: "Собрать ресурсы", en: "Collect" })}
              </button>
              <p className="mt-2 text-xs text-tg-hint">
                {t({
                  ru: "Клик дает еду и дерево, усиливается с эпохами.",
                  en: "Click gives food and wood, boosted by eras."
                })}
              </p>
            </div>
          </section>
        )}

        {tab === "buildings" && (
          <section className="space-y-4">
            {buildings.map((building) => (
              <div key={building.id} className="card space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{t(building.name)}</h3>
                    <p className="text-xs text-tg-hint">{t(building.description)}</p>
                  </div>
                  <span className="text-sm">Lv. {state.buildings[building.id] ?? 0}</span>
                </div>
                <div className="text-xs text-tg-hint">
                  {Object.entries(building.cost)
                    .map(([id, amount]) => `${t(resources.find((r) => r.id === id)!.name)}: ${amount}`)
                    .join(" · ")}
                </div>
                <button
                  className="button-primary w-full"
                  onClick={() => handleAction({ type: "build", payload: { buildingId: building.id } })}
                >
                  {t({ ru: "Построить", en: "Build" })}
                </button>
              </div>
            ))}
          </section>
        )}

        {tab === "research" && (
          <section className="space-y-4">
            {techs.map((tech) => (
              <div key={tech.id} className="card space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{t(tech.name)}</h3>
                    <p className="text-xs text-tg-hint">{t(tech.description)}</p>
                  </div>
                  <span className="text-xs text-tg-hint">
                    {state.techs[tech.id] ? t({ ru: "Изучено", en: "Done" }) : t({ ru: "Новое", en: "New" })}
                  </span>
                </div>
                <div className="text-xs text-tg-hint">
                  {Object.entries(tech.cost)
                    .map(([id, amount]) => `${t(resources.find((r) => r.id === id)!.name)}: ${amount}`)
                    .join(" · ")}
                </div>
                <button
                  className={clsx("button-primary w-full", state.techs[tech.id] && "opacity-50")}
                  onClick={() => handleAction({ type: "research", payload: { techId: tech.id } })}
                  disabled={state.techs[tech.id]}
                >
                  {t({ ru: "Исследовать", en: "Research" })}
                </button>
              </div>
            ))}
          </section>
        )}

        {tab === "workers" && (
          <section className="space-y-4">
            <div className="card text-sm">
              <p className="text-tg-hint">
                {t({ ru: "Свободные жители", en: "Free villagers" })}: {availablePopulation}
              </p>
            </div>
            {workers.map((worker) => (
              <div key={worker.id} className="card space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{t(worker.name)}</h3>
                    <p className="text-xs text-tg-hint">
                      {t({ ru: "Влияют на", en: "Affects" })}: {worker.affects.map((id) => t(resources.find((r) => r.id === id)!.name)).join(", ")}
                    </p>
                  </div>
                  <span className="text-sm">{state.workers[worker.id]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="button-secondary"
                    onClick={() =>
                      handleAction({
                        type: "assign_workers",
                        payload: { role: worker.id, count: Math.max(0, state.workers[worker.id] - 1) }
                      })
                    }
                  >
                    -
                  </button>
                  <button
                    className="button-secondary"
                    onClick={() =>
                      handleAction({
                        type: "assign_workers",
                        payload: { role: worker.id, count: state.workers[worker.id] + 1 }
                      })
                    }
                  >
                    +
                  </button>
                  <span className="text-xs text-tg-hint">
                    {t({ ru: "Бонус", en: "Bonus" })}: +{(worker.bonusPerWorker * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </section>
        )}

        {tab === "era" && (
          <section className="space-y-4">
            {eras.map((entry) => {
              const hasTech = state.techs[entry.requirements.techId];
              const hasPopulation = state.resources.population >= entry.requirements.population;
              const hasResources = Object.entries(entry.requirements.resources).every(
                ([id, amount]) => state.resources[id as keyof typeof state.resources] >= amount
              );
              const canAdvance = entry.id !== state.eraId && hasTech && hasPopulation && hasResources;
              return (
                <div key={entry.id} className="card space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{t(entry.name)}</h3>
                      <p className="text-xs text-tg-hint">{t(entry.description)}</p>
                    </div>
                    <span className="text-xs text-tg-hint">x{entry.bonus.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-tg-hint">
                    {t({ ru: "Требования", en: "Requirements" })}: {t(techs.find((tech) => tech.id === entry.requirements.techId)!.name)} · {t({ ru: "Население", en: "Population" })}: {entry.requirements.population}
                  </div>
                  <div className="text-xs text-tg-hint">
                    {Object.entries(entry.requirements.resources)
                      .map(([id, amount]) => `${t(resources.find((r) => r.id === id)!.name)}: ${amount}`)
                      .join(" · ")}
                  </div>
                  <button
                    className={clsx("button-primary w-full", entry.id === state.eraId && "opacity-50")}
                    onClick={() => handleAction({ type: "advance_era", payload: { eraId: entry.id } })}
                    disabled={!canAdvance}
                  >
                    {entry.id === state.eraId
                      ? t({ ru: "Текущая эпоха", en: "Current" })
                      : t({ ru: "Перейти", en: "Advance" })}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {tab === "resources" && (
          <section className="space-y-4">
            {resources.map((resource) => (
              <div key={resource.id} className="card flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{t(resource.name)}</h3>
                  <p className="text-xs text-tg-hint">{t({ ru: "Вместимость", en: "Capacity" })}: {Math.floor(state.capacities[resource.id])}</p>
                </div>
                <span className="text-base font-semibold">{Math.floor(state.resources[resource.id])}</span>
              </div>
            ))}
          </section>
        )}

        {tab === "settings" && (
          <section className="space-y-4">
            <div className="card space-y-2">
              <h3 className="font-semibold">{t({ ru: "Сброс", en: "Reset" })}</h3>
              <p className="text-xs text-tg-hint">
                {t({ ru: "Сбросит поселение и начнет заново.", en: "Resets your settlement progress." })}
              </p>
              <button className="button-secondary w-full" onClick={handleReset}>
                {t({ ru: "Сбросить прогресс", en: "Reset progress" })}
              </button>
            </div>
            <div className="card space-y-2">
              <h3 className="font-semibold">{t({ ru: "Язык", en: "Language" })}</h3>
              <div className="flex gap-2">
                <button
                  className={clsx("button-secondary", language === "ru" && "bg-tg-button text-tg-button-text")}
                  onClick={() => setLanguage("ru")}
                >
                  RU
                </button>
                <button
                  className={clsx("button-secondary", language === "en" && "bg-tg-button text-tg-button-text")}
                  onClick={() => setLanguage("en")}
                >
                  EN
                </button>
              </div>
            </div>
            <AdminPanel enabled={import.meta.env.VITE_ENABLE_ADMIN === "true"} />
            <ExportPanel state={state} token={token!} language={language} />
          </section>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-tg-secondary/95 px-2 py-2 backdrop-blur">
        <div className="flex items-center justify-between gap-1 overflow-x-auto">
          {tabs.map((item) => (
            <button
              key={item.id}
              className={clsx(
                "flex min-w-[80px] flex-col items-center rounded-xl px-2 py-2 text-xs",
                tab === item.id ? "bg-white/10 text-tg-text" : "text-tg-hint"
              )}
              onClick={() => setTab(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
      </nav>

      <div className="fixed right-4 top-20 z-40 space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={clsx(
              "rounded-xl px-4 py-2 text-xs shadow",
              toast.type === "error" ? "bg-red-500/80" : "bg-emerald-500/80"
            )}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
};
