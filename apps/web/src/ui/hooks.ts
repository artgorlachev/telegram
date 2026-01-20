import { useEffect, useState } from "react";

export type Toast = { id: string; message: string; type?: "success" | "error" };

export const useToasts = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = (message: string, type: Toast["type"] = "success") => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  };

  return { toasts, pushToast };
};

export const useTelegramTheme = () => {
  const [theme, setTheme] = useState<Record<string, string>>({});

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();
    const updateTheme = () => {
      setTheme(tg.themeParams || {});
    };
    updateTheme();
    tg.onEvent?.("themeChanged", updateTheme);
    return () => {
      tg.offEvent?.("themeChanged", updateTheme);
    };
  }, []);

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const mapping: Record<string, string> = {
      bg_color: "--tg-theme-bg-color",
      text_color: "--tg-theme-text-color",
      hint_color: "--tg-theme-hint-color",
      link_color: "--tg-theme-link-color",
      button_color: "--tg-theme-button-color",
      button_text_color: "--tg-theme-button-text-color",
      secondary_bg_color: "--tg-theme-secondary-bg-color"
    };

    for (const [key, cssVar] of Object.entries(mapping)) {
      if (theme[key]) {
        root.style.setProperty(cssVar, theme[key]);
      }
    }
  }, [theme]);
};
